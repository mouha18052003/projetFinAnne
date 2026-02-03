import express from 'express';
import auth from '../middlewares/auth.middleware.js';
import { listClients, createClient } from '../controllers/client.controller.js';

const router = express.Router();

// L'agent doit être connecté
router.use(auth); 

// L'agent peut lister et créer
router.get('/', listClients);
router.post('/', createClient);

export default router;