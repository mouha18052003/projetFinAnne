import AuditLog from '../models/auditLog.model.js';
import { sql } from '../config/sqlServer.js';

/* ======================================================
   CACHE GLOBAL
====================================================== */
const timeCache       = new Map();
const actionCache     = new Map();
const entityTypeCache = new Map();

/* ======================================================
   HELPER — DIM_TIME (robuste avec contrainte UNIQUE)
====================================================== */
const getOrCreateSkTime = async (pool, dateStr) => {
    if (timeCache.has(dateStr)) return timeCache.get(dateStr);

    const d = new Date(dateStr);
    const full_date = d.toISOString().split('T')[0];
    const jour      = d.getDate();
    const mois      = d.getMonth() + 1;
    const annee     = d.getFullYear();
    const trimestre = Math.ceil(mois / 3);
    const semestre  = mois <= 6 ? 1 : 2;
    const nom_mois  = d.toLocaleString('fr-FR', { month: 'long' });

    try {
        const inserted = await pool.request()
            .input('full_date', sql.Date, full_date)
            .input('jour', sql.Int, jour)
            .input('mois', sql.Int, mois)
            .input('annee', sql.Int, annee)
            .input('trimestre', sql.Int, trimestre)
            .input('semestre', sql.Int, semestre)
            .input('nom_mois', sql.VarChar(20), nom_mois)
            .query(`
                INSERT INTO DIM_TIME (full_date, jour, mois, annee, trimestre, semestre, nom_mois)
                OUTPUT INSERTED.sk_time
                VALUES (@full_date, @jour, @mois, @annee, @trimestre, @semestre, @nom_mois)
            `);

        const sk = inserted.recordset[0].sk_time;
        timeCache.set(dateStr, sk);
        return sk;

    } catch (error) {
        // Si doublon UNIQUE → on refait SELECT
        const existing = await pool.request()
            .input('full_date', sql.Date, full_date)
            .query('SELECT sk_time FROM DIM_TIME WHERE full_date = @full_date');

        const sk = existing.recordset[0].sk_time;
        timeCache.set(dateStr, sk);
        return sk;
    }
};

/* ======================================================
   HELPER — DIM_ACTION
====================================================== */
const getOrCreateSkAction = async (pool, actionName) => {
    if (actionCache.has(actionName)) return actionCache.get(actionName);

    try {
        const inserted = await pool.request()
            .input('action_name', sql.VarChar(100), actionName)
            .query(`
                INSERT INTO DIM_ACTION (action_name)
                OUTPUT INSERTED.sk_action
                VALUES (@action_name)
            `);

        const sk = inserted.recordset[0].sk_action;
        actionCache.set(actionName, sk);
        return sk;

    } catch (error) {
        const existing = await pool.request()
            .input('action_name', sql.VarChar(100), actionName)
            .query('SELECT sk_action FROM DIM_ACTION WHERE action_name = @action_name');

        const sk = existing.recordset[0].sk_action;
        actionCache.set(actionName, sk);
        return sk;
    }
};

/* ======================================================
   HELPER — DIM_ENTITY_TYPE
====================================================== */
const getOrCreateSkEntityType = async (pool, entityTypeName) => {
    if (entityTypeCache.has(entityTypeName)) return entityTypeCache.get(entityTypeName);

    try {
        const inserted = await pool.request()
            .input('entity_type_name', sql.VarChar(50), entityTypeName)
            .query(`
                INSERT INTO DIM_ENTITY_TYPE (entity_type_name)
                OUTPUT INSERTED.sk_entity_type
                VALUES (@entity_type_name)
            `);

        const sk = inserted.recordset[0].sk_entity_type;
        entityTypeCache.set(entityTypeName, sk);
        return sk;

    } catch (error) {
        const existing = await pool.request()
            .input('entity_type_name', sql.VarChar(50), entityTypeName)
            .query('SELECT sk_entity_type FROM DIM_ENTITY_TYPE WHERE entity_type_name = @entity_type_name');

        const sk = existing.recordset[0].sk_entity_type;
        entityTypeCache.set(entityTypeName, sk);
        return sk;
    }
};

/* ======================================================
   ETL PRINCIPAL — FACT_AUDIT
====================================================== */
export const etlAudit = async () => {
    try {
        console.log("🔄 ETL FACT_AUDIT — Démarrage...");

        timeCache.clear();
        actionCache.clear();
        entityTypeCache.clear();

        const pool = await sql.connect();

        const logs = await AuditLog.find({}).lean();
        console.log(`📦 ${logs.length} logs trouvés`);

        if (logs.length === 0) {
            console.log("⚠️ Aucun log trouvé.");
            return;
        }

        // Charger DIM_AGENT
        const agentsMap = new Map();
        const agents = await pool.request()
            .query("SELECT sk_agent, userId FROM DIM_AGENT");

        agents.recordset.forEach(a =>
            agentsMap.set(a.userId, a.sk_agent)
        );

        // Grouper
        const grouped = {};

        for (const log of logs) {
            const date       = log.createdAt?.toISOString().split('T')[0];
            const agentId    = log.userId?.toString();
            const action     = log.action     || 'UNKNOWN';
            const entityType = log.entityType || 'UNKNOWN';

            if (!date || !agentId) continue;

            const key = `${date}_${agentId}_${action}_${entityType}`;

            if (!grouped[key]) {
                grouped[key] = { date, agentId, action, entityType, total_actions: 0 };
            }
            grouped[key].total_actions++;
        }

        console.log(`🗂️ ${Object.keys(grouped).length} groupes créés`);

        let processed = 0;
        let skipped   = 0;

        for (const row of Object.values(grouped)) {

            const sk_time        = await getOrCreateSkTime(pool, row.date);
            const sk_agent       = agentsMap.get(row.agentId);
            const sk_action      = await getOrCreateSkAction(pool, row.action);
            const sk_entity_type = await getOrCreateSkEntityType(pool, row.entityType);

            if (!sk_agent) {
                console.warn(`⚠️ Agent introuvable: ${row.agentId}`);
                skipped++;
                continue;
            }

            await pool.request()
                .input('sk_time',        sql.Int, sk_time)
                .input('sk_agent',       sql.Int, sk_agent)
                .input('sk_action',      sql.Int, sk_action)
                .input('sk_entity_type', sql.Int, sk_entity_type)
                .input('total_actions',  sql.Int, row.total_actions)
                .query(`
                    MERGE FACT_AUDIT AS target
                    USING (
                        SELECT @sk_time AS sk_time,
                               @sk_agent AS sk_agent,
                               @sk_action AS sk_action,
                               @sk_entity_type AS sk_entity_type
                    ) AS source
                    ON (
                        target.sk_time        = source.sk_time AND
                        target.sk_agent       = source.sk_agent AND
                        target.sk_action      = source.sk_action AND
                        target.sk_entity_type = source.sk_entity_type
                    )
                    WHEN MATCHED THEN
                        UPDATE SET total_actions = @total_actions
                    WHEN NOT MATCHED THEN
                        INSERT (sk_time, sk_agent, sk_action, sk_entity_type, total_actions)
                        VALUES (@sk_time, @sk_agent, @sk_action, @sk_entity_type, @total_actions);
                `);

            processed++;
        }

        console.log(`✅ FACT_AUDIT chargée : ${processed} lignes`);
        console.log(`⚠️ Ignorées : ${skipped}`);

    } catch (error) {
        console.error("❌ Erreur ETL FACT_AUDIT:", error.message);
        throw error;
    }
};