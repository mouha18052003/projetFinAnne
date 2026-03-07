import Account from '../models/account.model.js';
import Client from '../models/client.model.js';
import { sql } from '../config/sqlServer.js';

export const etlAccountCreation = async () => {
    try {
        console.log("🔄 ETL FACT_ACCOUNT_CREATION — Démarrage...");

        const pool = await sql.connect();

        const accounts = await Account.find({}).lean();
        console.log(`📦 ${accounts.length} comptes trouvés`);

        // 🔹 Charger mapping client → agent
        const clients = await Client.find({}, { _id: 1, createdBy: 1 }).lean();
        const clientIdToAgent = new Map();

        clients.forEach(c => {
            if (c.createdBy) {
                clientIdToAgent.set(
                    c._id.toString(),
                    c.createdBy.toString()
                );
            }
        });

        // 🔹 Charger DIM_AGENT
        const agentsMap = new Map();
        const agents = await pool.request()
            .query("SELECT sk_agent, userId FROM DIM_AGENT");

        agents.recordset.forEach(a =>
            agentsMap.set(a.userId, a.sk_agent)
        );

        // 🔹 Cache DIM_TIME
        const timeCache = new Map();

        const grouped = {};

        for (const account of accounts) {

            if (!account.createdAt || !account.clientId) continue;

            const dateObj = new Date(account.createdAt);
            const date = dateObj.toISOString().slice(0, 10);

            const clientId = account.clientId.toString();
            const agentId = clientIdToAgent.get(clientId);

            if (!agentId) continue;

            const key = `${date}_${agentId}`;

            if (!grouped[key]) {
                grouped[key] = {
                    date,
                    agentId,
                    total_accounts_created: 0
                };
            }

            grouped[key].total_accounts_created++;
        }

        let processed = 0;
        let skipped = 0;

        for (const row of Object.values(grouped)) {

            let sk_time;

            if (timeCache.has(row.date)) {
                sk_time = timeCache.get(row.date);
            } else {

                const existing = await pool.request()
                    .input('full_date', sql.Date, row.date)
                    .query("SELECT sk_time FROM DIM_TIME WHERE full_date = @full_date");

                if (existing.recordset.length > 0) {
                    sk_time = existing.recordset[0].sk_time;
                } else {

                    const d = new Date(row.date);
                    const jour = d.getDate();
                    const mois = d.getMonth() + 1;
                    const annee = d.getFullYear();
                    const trimestre = Math.ceil(mois / 3);
                    const semestre = mois <= 6 ? 1 : 2;
                    const nom_mois = d.toLocaleString('fr-FR', { month: 'long' });

                    const inserted = await pool.request()
                        .input('full_date', sql.Date, row.date)
                        .input('jour', sql.Int, jour)
                        .input('mois', sql.Int, mois)
                        .input('annee', sql.Int, annee)
                        .input('trimestre', sql.Int, trimestre)
                        .input('semestre', sql.Int, semestre)
                        .input('nom_mois', sql.VarChar(20), nom_mois)
                        .query(`
                            INSERT INTO DIM_TIME
                            (full_date, jour, mois, annee, trimestre, semestre, nom_mois)
                            OUTPUT INSERTED.sk_time
                            VALUES
                            (@full_date, @jour, @mois, @annee, @trimestre, @semestre, @nom_mois)
                        `);

                    sk_time = inserted.recordset[0].sk_time;
                }

                timeCache.set(row.date, sk_time);
            }

            const sk_agent = agentsMap.get(row.agentId);

            if (!sk_agent) {
                skipped++;
                continue;
            }

            await pool.request()
                .input('sk_time', sql.Int, sk_time)
                .input('sk_agent', sql.Int, sk_agent)
                .input('total_accounts_created', sql.Int, row.total_accounts_created)
                .query(`
                    MERGE FACT_ACCOUNT_CREATION AS target
                    USING (SELECT @sk_time AS sk_time, @sk_agent AS sk_agent) AS source
                    ON target.sk_time = source.sk_time
                       AND target.sk_agent = source.sk_agent
                    WHEN MATCHED THEN
                        UPDATE SET total_accounts_created = @total_accounts_created
                    WHEN NOT MATCHED THEN
                        INSERT (sk_time, sk_agent, total_accounts_created)
                        VALUES (@sk_time, @sk_agent, @total_accounts_created);
                `);

            processed++;
        }

        console.log(`✅ FACT_ACCOUNT_CREATION chargée : ${processed} lignes`);
        console.log(`⚠️ Ignorées : ${skipped}`);

    } catch (error) {
        console.error("❌ Erreur ETL FACT_ACCOUNT_CREATION:", error.message);
        throw error;
    }
};