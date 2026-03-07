import User from '../models/user.model.js';
import { sql } from '../config/sqlServer.js';

export const etlAgents = async () => {
    try {
        console.log("🔄 ETL DIM_AGENT — Démarrage...");

        const users = await User.find({}).lean();
        console.log(`📦 ${users.length} users trouvés`);

        if (users.length === 0) {
            console.log("⚠️ Aucun user trouvé.");
            return;
        }

        const pool = await sql.connect();
        let inserted = 0;
        let updated = 0;

        for (const user of users) {

            const userId = user._id.toString();
            const name   = user.name || 'Inconnu';
            const role   = user.role || 'USER';
            const status = user.status || 'ACTIVE';

            // Vérifier existence
            const existing = await pool.request()
                .input('userId', sql.VarChar(50), userId)
                .query(`
                    SELECT sk_agent, name, role, status
                    FROM DIM_AGENT
                    WHERE userId = @userId
                `);

            if (existing.recordset.length > 0) {

                const current = existing.recordset[0];

                // Mettre à jour seulement si changement
                if (
                    current.name !== name ||
                    current.role !== role ||
                    current.status !== status
                ) {
                    await pool.request()
                        .input('userId', sql.VarChar(50), userId)
                        .input('name', sql.VarChar(100), name)
                        .input('role', sql.VarChar(50), role)
                        .input('status', sql.VarChar(50), status)
                        .query(`
                            UPDATE DIM_AGENT
                            SET name = @name,
                                role = @role,
                                status = @status
                            WHERE userId = @userId
                        `);

                    updated++;
                }

            } else {

                await pool.request()
                    .input('userId', sql.VarChar(50), userId)
                    .input('name', sql.VarChar(100), name)
                    .input('role', sql.VarChar(50), role)
                    .input('status', sql.VarChar(50), status)
                    .query(`
                        INSERT INTO DIM_AGENT (userId, name, role, status)
                        VALUES (@userId, @name, @role, @status)
                    `);

                inserted++;
            }
        }

        console.log(`✅ DIM_AGENT terminé → ${inserted} insérés, ${updated} mis à jour`);

    } catch (err) {
        console.error("❌ Erreur ETL DIM_AGENT:", err.message);
        throw err;
    }
};