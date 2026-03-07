import Transaction from '../models/transaction.model.js';
import Account from '../models/account.model.js';
import { sql } from '../config/sqlServer.js';

/* ======================================================
   CACHE — évite requêtes répétées
====================================================== */
const timeCache = new Map();

/* ======================================================
   HELPER — DIM_TIME robuste avec cache + retry
====================================================== */
const getOrCreateSkTime = async (pool, dateStr) => {

    if (timeCache.has(dateStr)) return timeCache.get(dateStr);

    const d         = new Date(dateStr);
    const full_date = d.toISOString().split('T')[0];
    const jour      = d.getDate();
    const mois      = d.getMonth() + 1;
    const annee     = d.getFullYear();
    const trimestre = Math.ceil(mois / 3);
    const semestre  = mois <= 6 ? 1 : 2;
    const nom_mois  = d.toLocaleString('fr-FR', { month: 'long' });

    try {
        const inserted = await pool.request()
            .input('full_date', sql.Date,       full_date)
            .input('jour',      sql.Int,         jour)
            .input('mois',      sql.Int,         mois)
            .input('annee',     sql.Int,         annee)
            .input('trimestre', sql.Int,         trimestre)
            .input('semestre',  sql.Int,         semestre)
            .input('nom_mois',  sql.VarChar(20), nom_mois)
            .query(`
                INSERT INTO DIM_TIME (full_date, jour, mois, annee, trimestre, semestre, nom_mois)
                OUTPUT INSERTED.sk_time
                VALUES (@full_date, @jour, @mois, @annee, @trimestre, @semestre, @nom_mois)
            `);

        const sk = inserted.recordset[0].sk_time;
        timeCache.set(dateStr, sk);
        return sk;

    } catch (err) {
        // Si violation UNIQUE → on récupère
        const existing = await pool.request()
            .input('full_date', sql.Date, full_date)
            .query('SELECT sk_time FROM DIM_TIME WHERE full_date = @full_date');

        const sk = existing.recordset[0].sk_time;
        timeCache.set(dateStr, sk);
        return sk;
    }
};

/* ======================================================
   ETL PRINCIPAL — FACT_ACCOUNT_ACTIVITY
====================================================== */
export const etlAccountActivity = async () => {

    try {
        console.log("🔄 ETL FACT_ACCOUNT_ACTIVITY — Démarrage...");

        timeCache.clear();

        const pool = await sql.connect();

        // 1️⃣ Extraire transactions MongoDB
        const transactions = await Transaction.find({}).lean();
        console.log(`📦 ${transactions.length} transactions trouvées`);

        if (transactions.length === 0) {
            console.log("⚠️ Aucune transaction trouvée.");
            return;
        }

        // 2️⃣ Mapper ObjectId → accountNumber
        const accountsDocs = await Account.find({}, { _id: 1, accountNumber: 1 }).lean();
        const accountIdToNumber = new Map();

        accountsDocs.forEach(acc => {
            accountIdToNumber.set(acc._id.toString(), acc.accountNumber);
        });

        console.log(`🗺️ ${accountsDocs.length} comptes mappés`);

        // 3️⃣ Charger DIM_ACCOUNT SQL
        const accountsMap = new Map();
        const accounts = await pool.request()
            .query("SELECT sk_account, accountNumber FROM DIM_ACCOUNT");

        accounts.recordset.forEach(a =>
            accountsMap.set(a.accountNumber, a.sk_account)
        );

        // 4️⃣ Grouper par date + compte
        const grouped = {};

        for (const tx of transactions) {

            const date   = tx.createdAt?.toISOString().split('T')[0];
            const amount = Number(tx.amount) || 0;

            if (!date) continue;

            const fromId = tx.fromAccountId?.toString();
            const toId   = tx.toAccountId?.toString();

            // 🔒 Protection contre double comptage si même compte
            if (fromId && toId && fromId === toId) {

                const accNumber = accountIdToNumber.get(fromId);
                if (!accNumber) continue;

                const key = `${date}_${accNumber}`;

                if (!grouped[key]) {
                    grouped[key] = {
                        date,
                        accountNumber: accNumber,
                        total_in: 0,
                        total_out: 0,
                        transaction_count: 0
                    };
                }

                grouped[key].transaction_count += 1;
                continue;
            }

            // Compte SOURCE → total_out
            if (fromId) {
                const fromNumber = accountIdToNumber.get(fromId);

                if (fromNumber) {
                    const key = `${date}_${fromNumber}`;

                    if (!grouped[key]) {
                        grouped[key] = {
                            date,
                            accountNumber: fromNumber,
                            total_in: 0,
                            total_out: 0,
                            transaction_count: 0
                        };
                    }

                    grouped[key].total_out += amount;
                    grouped[key].transaction_count += 1;
                }
            }

            // Compte DESTINATION → total_in
            if (toId) {
                const toNumber = accountIdToNumber.get(toId);

                if (toNumber) {
                    const key = `${date}_${toNumber}`;

                    if (!grouped[key]) {
                        grouped[key] = {
                            date,
                            accountNumber: toNumber,
                            total_in: 0,
                            total_out: 0,
                            transaction_count: 0
                        };
                    }

                    grouped[key].total_in += amount;
                    grouped[key].transaction_count += 1;
                }
            }
        }

        console.log(`🗂️ ${Object.keys(grouped).length} groupes créés`);

        // 5️⃣ Charger dans SQL Server
        let processed = 0;
        let skipped   = 0;

        for (const row of Object.values(grouped)) {

            const sk_time    = await getOrCreateSkTime(pool, row.date);
            const sk_account = accountsMap.get(row.accountNumber);

            if (!sk_account) {
                console.warn(`⚠️ Compte introuvable: ${row.accountNumber}`);
                skipped++;
                continue;
            }

            await pool.request()
                .input('sk_time',           sql.Int,           sk_time)
                .input('sk_account',        sql.Int,           sk_account)
                .input('total_in',          sql.Decimal(18,2), row.total_in)
                .input('total_out',         sql.Decimal(18,2), row.total_out)
                .input('transaction_count', sql.Int,           row.transaction_count)
                .query(`
                    MERGE FACT_ACCOUNT_ACTIVITY AS target
                    USING (
                        SELECT @sk_time AS sk_time,
                               @sk_account AS sk_account
                    ) AS source
                    ON (
                        target.sk_time    = source.sk_time AND
                        target.sk_account = source.sk_account
                    )
                    WHEN MATCHED THEN
                        UPDATE SET
                            total_in          = @total_in,
                            total_out         = @total_out,
                            transaction_count = @transaction_count
                    WHEN NOT MATCHED THEN
                        INSERT (sk_time, sk_account, total_in, total_out, transaction_count)
                        VALUES (@sk_time, @sk_account, @total_in, @total_out, @transaction_count);
                `);

            processed++;
        }

        console.log(`✅ FACT_ACCOUNT_ACTIVITY chargée : ${processed} lignes`);
        console.log(`⚠️ Ignorées : ${skipped}`);

        // 6️⃣ Détection anomalies améliorée
        const suspicious = Object.values(grouped)
            .filter(r => r.total_out > (r.total_in * 1.5)) // seuil 150%
            .map(r => r.accountNumber);

        if (suspicious.length > 0) {
            console.warn(`🚨 Comptes fortement débiteurs (>150% sorties vs entrées): ${suspicious.join(', ')}`);
        }

    } catch (error) {
        console.error("❌ Erreur ETL FACT_ACCOUNT_ACTIVITY:", error.message);
        throw error;
    }
};