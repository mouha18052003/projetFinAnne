import express from 'express';
import auth from '../middlewares/auth.middleware.js';
import rbac from '../middlewares/rbac.middleware.js';
import { listAuditLogs } from '../controllers/audit.controller.js';

const router = express.Router();

/**
 * PROTECTION DE HAUTE SÉCURITÉ
 * L'accès aux journaux d'audit est strictement réservé aux ADMINS.
 */
router.use(auth, rbac.requireRole('ADMIN'));

// Route : GET /api/audit
router.get('/', listAuditLogs);

export default router;