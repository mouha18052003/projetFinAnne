import { sql } from '../config/sqlServer.js';
import Transaction from '../models/transaction.model.js';
import Account from '../models/account.model.js'; // ← AJOUT

const getOrCreateSkTime = async (pool, date) => {
    const d = new Date(date);
    const full_date = d.toISOString().split('T')[0];
    const jour = d.getDate();
    const mois = d.getMonth() + 1;
    const annee = d.getFullYear();
    const trimestre = Math.ceil(mois / 3);
    const semestre = mois <= 6 ? 1 : 2;
    const nom_mois = d.toLocaleString('fr-FR', { month: 'long' });

    const existing = await pool.request()
        .input('full_date', sql.Date, full_date)
        .query('SELECT sk_time FROM DIM_TIME WHERE full_date = @full_date');

    if (existing.recordset.length > 0) return existing.recordset[0].sk_time;

    const inserted = await pool.request()
        .input('full_date', sql.Date, full_date)
        .input('jour', sql.Int, jour)
        .input('mois', sql.Int, mois)
        .input('annee', sql.Int, annee)
        .input('trimestre', sql.Int, trimestre)
        .input('semestre', sql.Int, semestre)
        .input('nom_mois', sql.VarChar, nom_mois)
        .query(`
            INSERT INTO DIM_TIME (full_date, jour, mois, annee, trimestre, semestre, nom_mois)
            OUTPUT INSERTED.sk_time
            VALUES (@full_date, @jour, @mois, @annee, @trimestre, @semestre, @nom_mois)
        `);

    return inserted.recordset[0].sk_time;
};

export const etlTransactions = async () => {
    try {
        console.log("🔄 ETL FACT_TRANSACTIONS — Démarrage...");

        const pool = await sql.connect();

        // 1. Extraire transactions MongoDB
        const transactions = await Transaction.find({}).lean();
        console.log(`📦 ${transactions.length} transactions trouvées`);

        // 2. ← FIX PRINCIPAL : Charger comptes MongoDB pour résoudre ObjectId → accountNumber
        const accountsDocs = await Account.find({}, { _id: 1, accountNumber: 1 }).lean();
        const accountIdToNumber = new Map();
        accountsDocs.forEach(acc => {
            accountIdToNumber.set(acc._id.toString(), acc.accountNumber);
        });
        console.log(`🗺️ ${accountsDocs.length} comptes mappés`);

        // 3. Charger DIM SQL Server en mémoire
        const agentsMap  = new Map();
        const accountsMap = new Map();
        const typesMap   = new Map();

        const typeNormalize = {
            'Dépôt': 'DEPOSIT', 'Retrait': 'WITHDRAW', 'Transfert': 'TRANSFER',
            'DEPOSIT': 'DEPOSIT', 'WITHDRAW': 'WITHDRAW', 'TRANSFER': 'TRANSFER'
        };

        const agents = await pool.request().query("SELECT sk_agent, userId FROM DIM_AGENT");
        agents.recordset.forEach(a => agentsMap.set(a.userId, a.sk_agent));

        const accounts = await pool.request().query("SELECT sk_account, accountNumber FROM DIM_ACCOUNT");
        accounts.recordset.forEach(a => accountsMap.set(a.accountNumber, a.sk_account));

        const types = await pool.request().query("SELECT sk_transaction_type, type FROM DIM_TRANSACTION_TYPE");
        types.recordset.forEach(t => typesMap.set(t.type, t.sk_transaction_type));

        // 4. Grouper
        const grouped = {};

        for (const tx of transactions) {
            const date    = tx.createdAt?.toISOString().split('T')[0];
            const agentId = tx.createdBy?.toString();
            const type    = typeNormalize[tx.type] || tx.type?.toUpperCase();

            // ← FIX : Résoudre ObjectId → accountNumber
            const fromObjectId = tx.fromAccountId?.toString();
            const toObjectId   = tx.toAccountId?.toString();

            // DEPOSIT n'a pas de fromAccountId → utiliser toAccountId
            const accountObjectId = fromObjectId || toObjectId;
            const accountNumber   = accountIdToNumber.get(accountObjectId);

            if (!date || !agentId || !type || !accountNumber) {
                console.warn(`⚠️ Skip: type=${tx.type} accountObjectId=${accountObjectId} accountNumber=${accountNumber}`);
                continue;
            }

            const key = `${date}_${agentId}_${accountNumber}_${type}`;

            if (!grouped[key]) {
                grouped[key] = { date, agentId, accountNumber, type, total_transactions: 0, total_amount: 0 };
            }

            grouped[key].total_transactions += 1;
            grouped[key].total_amount += tx.amount || 0;
        }

        // 5. Charger dans SQL Server
        let processed = 0;
        let skipped = 0;

        for (const key of Object.keys(grouped)) {
            const row = grouped[key];

            const sk_time    = await getOrCreateSkTime(pool, row.date);
            const sk_agent   = agentsMap.get(row.agentId);
            const sk_account = accountsMap.get(row.accountNumber);
            const sk_type    = typesMap.get(row.type);

            if (!sk_agent || !sk_account || !sk_type) {
                console.warn(`⚠️ Clé SQL manquante: agent=${sk_agent} account=${sk_account} type=${sk_type} | accountNumber=${row.accountNumber}`);
                skipped++;
                continue;
            }

            const avg_amount = row.total_amount / row.total_transactions;

            await pool.request()
                .input('sk_time',             sql.Int,           sk_time)
                .input('sk_agent',            sql.Int,           sk_agent)
                .input('sk_account',          sql.Int,           sk_account)
                .input('sk_transaction_type', sql.Int,           sk_type)
                .input('total_transactions',  sql.Int,           row.total_transactions)
                .input('total_amount',        sql.Decimal(18,2), row.total_amount)
                .input('avg_amount',          sql.Decimal(18,2), avg_amount)
                .query(`
                    MERGE FACT_TRANSACTIONS AS target
                    USING (
                        SELECT @sk_time AS sk_time, @sk_agent AS sk_agent,
                               @sk_account AS sk_account, @sk_transaction_type AS sk_transaction_type
                    ) AS source
                    ON (
                        target.sk_time             = source.sk_time AND
                        target.sk_agent            = source.sk_agent AND
                        target.sk_account          = source.sk_account AND
                        target.sk_transaction_type = source.sk_transaction_type
                    )
                    WHEN MATCHED THEN
                        UPDATE SET
                            total_transactions = @total_transactions,
                            total_amount       = @total_amount,
                            avg_amount         = @avg_amount
                    WHEN NOT MATCHED THEN
                        INSERT (sk_time, sk_agent, sk_account, sk_transaction_type,
                                total_transactions, total_amount, avg_amount)
                        VALUES (@sk_time, @sk_agent, @sk_account, @sk_transaction_type,
                                @total_transactions, @total_amount, @avg_amount);
                `);

            processed++;
        }

        console.log(`✅ FACT_TRANSACTIONS chargée : ${processed} lignes`);
        console.log(`⚠️ Ignorées (clé manquante) : ${skipped}`);

    } catch (error) {
        console.error("❌ Erreur ETL FACT_TRANSACTIONS:", error.message);
        throw error;
    }
};