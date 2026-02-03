import express from 'express';
import auth from '../middlewares/auth.middleware.js';
import { deposit, withdraw, transfer, listTransactions } from '../controllers/transaction.controller.js';

const router = express.Router();

// 1. Protection globale
router.use(auth);

// 2. Définition des routes (On appelle les fonctions directement)
router.post('/deposit', deposit);     
router.post('/withdraw', withdraw);   
router.post('/transfer', transfer);   

// Consulter son propre historique
router.get('/', listTransactions);    

export default router;