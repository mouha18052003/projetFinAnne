import Account from '../models/account.model.js';
import { sql } from '../config/sqlServer.js';

export const etlAccounts = async () => {
    try {
        console.log("🔄 ETL DIM_ACCOUNT — Démarrage...");

        const accounts = await Account.find({}).lean();
        console.log(`📦 ${accounts.length} comptes trouvés`);

        if (accounts.length === 0) {
            console.log("⚠️ Aucun compte trouvé.");
            return;
        }

        const pool = await sql.connect();
        let inserted = 0;
        let updated = 0;

        for (const account of accounts) {

            const accountNumber = account.accountNumber;
            const status = account.status || 'ACTIVE';

            const existing = await pool.request()
                .input('accountNumber', sql.VarChar(50), accountNumber)
                .query(`
                    SELECT sk_account, status
                    FROM DIM_ACCOUNT
                    WHERE accountNumber = @accountNumber
                `);

            if (existing.recordset.length > 0) {

                const current = existing.recordset[0];

                if (current.status !== status) {
                    await pool.request()
                        .input('accountNumber', sql.VarChar(50), accountNumber)
                        .input('status', sql.VarChar(50), status)
                        .query(`
                            UPDATE DIM_ACCOUNT
                            SET status = @status
                            WHERE accountNumber = @accountNumber
                        `);

                    updated++;
                }

            } else {

                await pool.request()
                    .input('accountNumber', sql.VarChar(50), accountNumber)
                    .input('status', sql.VarChar(50), status)
                    .query(`
                        INSERT INTO DIM_ACCOUNT (accountNumber, status)
                        VALUES (@accountNumber, @status)
                    `);

                inserted++;
            }
        }

        console.log(`✅ DIM_ACCOUNT terminé → ${inserted} insérés, ${updated} mis à jour`);

    } catch (err) {
        console.error("❌ Erreur ETL DIM_ACCOUNT:", err.message);
        throw err;
    }
};