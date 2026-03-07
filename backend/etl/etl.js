import cron from 'node-cron';
import { etlAgents }          from './etlAgent.js';
import { etlAccounts }        from './etlAccount.js';
import { etlTransactions }    from './etlTransactions.js';
import { etlClients }         from './etlClients.js';          // ← AJOUT
import { etlAccountCreation } from './etlAccountCreation.js'; // ← AJOUT
import { etlAccountActivity } from './etlAccountActivity.js'; // ← AJOUT
import { etlAudit }           from './etlAudit.js';           // ← AJOUT

let isRunning = false;

export const runAllETL = async () => {

    if (isRunning) {
        console.log("⚠️ ETL déjà en cours — Ignoré");
        return;
    }

    try {
        isRunning = true;
        console.log("🚀 ETL Global — Démarrage...");
        const startTime = Date.now();

        // 🔵 ORDRE 1 — Dimensions d'abord (obligatoire)
        await etlAgents();
        await etlAccounts();

        // 🟢 ORDRE 2 — Facts ensuite
        await etlTransactions();
        await etlClients();
        await etlAccountCreation();
        await etlAccountActivity();
        await etlAudit(); // ← En dernier car crée DIM_ACTION + DIM_ENTITY_TYPE

        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`✅ ETL Global — Terminé en ${duration}s`);

    } catch (error) {
        console.error("❌ Erreur ETL Global :", error.message);
    } finally {
        isRunning = false;
    }
};

export const startETLCron = () => {
    cron.schedule("*/5 * * * *", async () => {
        console.log(`⏰ ETL Auto — ${new Date().toLocaleString('fr-FR')}`);
        await runAllETL();
    });
    console.log("⏰ ETL Cron démarré — toutes les 5 minutes");
};