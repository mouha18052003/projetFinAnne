import express from 'express';
import authRoutes from './auth.routes.js';
import adminRoutes from './admin.routes.js';
import accountRoutes from './account.routes.js';
import transactionRoutes from './transaction.routes.js';
import auditRoutes from './audit.routes.js';
import clientRoutes from './client.routes.js'; // 1. Importez la nouvelle route

const router = express.Router();

// Organisation des préfixes d'URL
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/accounts', accountRoutes);
router.use('/transactions', transactionRoutes);
router.use('/audit', auditRoutes);
router.use('/clients', clientRoutes); // 2. Ajoutez le préfixe pour les agents

export default router;