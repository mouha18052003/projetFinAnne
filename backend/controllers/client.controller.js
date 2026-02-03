import Client from '../models/client.model.js';
import { logAction } from '../services/audit.service.js';

/**
 * Créer un nouveau client
 */
export const createClient = async (req, res) => {
  try {
    const { fullName, phone, email, address } = req.body;

    if (!fullName || !email) {
      return res.status(400).json({ message: 'fullName and email are required' });
    }

    const existing = await Client.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Client with this email already exists' });
    }

    // --- CORRECTION ICI : On lie le client à l'agent qui le crée ---
    const client = await Client.create({ 
      fullName, 
      phone, 
      email, 
      address,
      createdBy: req.user._id // Très important pour ton filtre listClients
    });

    if (req.user) {
      await logAction({
        action: 'CREATE_CLIENT',
        userId: req.user._id,
        entityType: 'Client',
        entityId: client._id,
        details: { fullName: client.fullName, email: client.email },
      });
    }

    return res.status(201).json(client);
  } catch (error) {
    return res.status(500).json({ message: 'Error creating client', error: error.message });
  }
};

/**
 * Lister les clients (Filtré pour l'Agent, Global pour l'Admin)
 */
export const listClients = async (req, res) => {
  try {
    const filter = {};
    
    // Si l'utilisateur n'est pas ADMIN, il ne voit que SES propres créations
    if (req.user.role !== 'ADMIN') {
      filter.createdBy = req.user._id;
    }

    const clients = await Client.find(filter)
      .populate('createdBy', 'name email') 
      .sort({ createdAt: -1 });

    return res.json(clients);
  } catch (error) {
    return res.status(500).json({ message: 'Erreur lors de la récupération', error: error.message });
  }
};