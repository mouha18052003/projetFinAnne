import Account from '../models/account.model.js';
import Client from '../models/client.model.js';
import generateAccountNumber from '../utils/generateAccountNumber.js';
import auditService from '../services/audit.service.js';

/**
 * Création d'un compte (Uniquement par ADMIN ou STAFF/USER)
 */
export const createAccount = async (req, res) => {
  try {
    const { clientId, initialBalance } = req.body;
    
    if (req.user.role !== 'ADMIN' && req.user.role !== 'USER') {
      return res.status(403).json({ message: "Action interdite : Seul le personnel peut créer des comptes." });
    }

    if (!clientId) {
      return res.status(400).json({ message: 'clientId is required' });
    }

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const account = await Account.create({
      clientId: client._id,
      accountNumber: generateAccountNumber(),
      balance: initialBalance && initialBalance > 0 ? initialBalance : 0,
    });

    await account.populate('clientId', 'fullName email');

    if (req.user) {
      await auditService.logAction({
        action: 'CREATE_ACCOUNT',
        userId: req.user._id,
        entityType: 'Account',
        entityId: account._id,
        details: { clientId: account.clientId, accountNumber: account.accountNumber },
      });
    }

    return res.status(201).json(account);
  } catch (error) {
    return res.status(500).json({ message: 'Erreur lors de la création du compte', error: error.message });
  }
};

/**
 * Récupérer les comptes (C'EST CETTE FONCTION QUI MANQUAIT)
 */
export const getMyAccounts = async (req, res) => {
  try {
    let filter = {};

    // On autorise l'Agent (USER) et l'ADMIN à voir TOUS les comptes
    // On ne filtre par email que si c'est un rôle 'CLIENT' (si vous en avez un)
    if (req.user.role === 'CLIENT') {
      const client = await Client.findOne({ email: req.user.email });
      if (!client) return res.status(404).json({ message: 'Dossier non trouvé' });
      filter.clientId = client._id;
    }

    const accounts = await Account.find(filter)
      .populate('clientId', 'fullName email')
      .sort({ createdAt: -1 });

    return res.json(accounts);
  } catch (error) {
    return res.status(500).json({ message: 'Erreur récupération', error: error.message });
  }
};
/**
 * Récupérer un compte spécifique
 */
export const getAccountById = async (req, res) => {
  try {
    const { id } = req.params;
    const account = await Account.findById(id).populate('clientId', 'fullName email');
    
    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    if (req.user.role === 'USER') {
      const clientEmail = account.clientId?.email;
      if (!clientEmail || clientEmail !== req.user.email) {
        return res.status(403).json({ message: 'Accès refusé.' });
      }
    }
    
    return res.json(account);
  } catch (error) {
    return res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};