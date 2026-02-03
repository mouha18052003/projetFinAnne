import express from 'express';
import authController from '../controllers/auth.controller.js';

const router = express.Router();

/**
 * Route : POST /api/auth/login
 * Public : Permet d'échanger des identifiants contre un Token JWT
 */
router.post('/login', authController.login);

export default router;