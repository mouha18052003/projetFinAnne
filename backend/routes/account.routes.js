import express from 'express';
import auth from '../middlewares/auth.middleware.js';
import { getMyAccounts, createAccount } from '../controllers/account.controller.js';
import { deposit, withdraw, transfer, getMyProcessedTransactions, listTransactions } from '../controllers/transaction.controller.js';

const router = express.Router();

router.use(auth);

// --- Gestion des Comptes ---
// URL finale : /api/accounts
router.get('/', getMyAccounts); 
router.post('/', createAccount);


// Ajoutez cette ligne
router.get('/transactions/me', getMyProcessedTransactions);

// --- Gestion des Transactions ---
// URL finale : /api/accounts/transactions
router.get('/transactions', listTransactions); 

// Actions spécifiques
router.post('/deposit', deposit);
router.post('/withdraw', withdraw);
router.post('/transfer', transfer);

export default router;