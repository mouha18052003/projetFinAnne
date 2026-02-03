import express from 'express';

// Import des contrôleurs
import { listUsers, createUser } from '../controllers/user.controller.js';
import { createAccount, getMyAccounts } from '../controllers/account.controller.js';
import { listClients, createClient } from '../controllers/client.controller.js';
import { listTransactions, deposit, withdraw, transfer } from '../controllers/transaction.controller.js';
import { listAuditLogs } from '../controllers/audit.controller.js';

// Import des middlewares
import auth from '../middlewares/auth.middleware.js';
import rbac from '../middlewares/rbac.middleware.js';

const router = express.Router();

/**
 * PROTECTION GLOBALE : Token valide + Rôle ADMIN
 */
router.use(auth, rbac.requireRole('ADMIN'));

// --- Gestion des Utilisateurs ---
router.get('/users', listUsers);
router.post('/users', createUser);

// --- Gestion des Clients ---
router.get('/clients', listClients);
router.post('/clients', createClient);

// --- Gestion des Comptes ---
router.post('/accounts', createAccount);
router.get('/accounts', getMyAccounts);

// --- Actions financières (Transactions) ---

// --- Actions financières (Transactions) ---

// Lister (GET /api/admin/transactions)
router.get('/transactions', listTransactions);

// Créer (POST /api/admin/transactions)
// Vérifiez que le "type" envoyé par le front correspond EXACTEMENT (Majuscules incluses)
router.post('/do-transaction', (req, res, next) => {
    const { type } = req.body;
    console.log("Admin effectue une action de type:", type); // Log de debug utile
    
    if (type === 'Transfert' || type === 'Transfer') return transfer(req, res, next);
    if (type === 'Dépôt' || type === 'Deposit') return deposit(req, res, next);
    if (type === 'Retrait' || type === 'Withdraw') return withdraw(req, res, next);
    
    return res.status(400).json({ message: `Type [${type}] non reconnu` });
});


// Routes spécifiques (Optionnelles si vous les utilisez ailleurs)
router.post('/transactions/deposit', deposit); 
router.post('/transactions/withdraw', withdraw);
router.post('/transactions/transfer', transfer); 

// --- Surveillance ---
router.get('/audit-logs', listAuditLogs);

export default router;