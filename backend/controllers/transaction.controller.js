import Transaction from '../models/transaction.model.js';
import transactionService from '../services/transaction.service.js';

/**
 * Effectuer un dépôt (DEPOSIT)
 */
export const deposit = async (req, res) => { // ✅ Ajout de export
  const { accountId, amount } = req.body;
  
  if (!accountId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Un ID de compte et un montant positif sont requis' });
  }

  try {
    const tx = await transactionService.performDeposit({ accountId, amount, user: req.user });
    return res.status(201).json(tx);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

/**
 * Effectuer un retrait (WITHDRAW)
 */
export const withdraw = async (req, res) => { // ✅ Ajout de export
  const { accountId, amount } = req.body;
  
  if (!accountId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Un ID de compte et un montant positif sont requis' });
  }

  try {
    const tx = await transactionService.performWithdraw({ accountId, amount, user: req.user });
    return res.status(201).json(tx);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

/**
 * Effectuer un virement (TRANSFER)
 */
export const transfer = async (req, res) => { // ✅ Ajout de export
  const { fromAccountId, toAccountId, amount } = req.body;

  console.log("Payload reçu par le serveur:", req.body);
  
  if (!fromAccountId || !toAccountId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Les comptes source/destination et un montant positif sont requis' });
  }

  try {
    const tx = await transactionService.performTransfer({ fromAccountId, toAccountId, amount, user: req.user });
    return res.status(201).json(tx);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};


export const getMyProcessedTransactions = async (req, res) => {
  try {
    // On cherche par createdBy car c'est ce qu'utilise votre service
    const transactions = await Transaction.find({ createdBy: req.user._id })
      .populate('fromAccountId', 'accountNumber')
      .populate('toAccountId', 'accountNumber')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Erreur récupération historique" });
  }
};

/**
 * Lister l'historique des transactions
 */
export const listTransactions = async (req, res) => { // ✅ Ajout de export
  try {
    const filter = {};
    if (req.user.role === 'USER') {
      filter.createdBy = req.user._id;
    } else {
      if (req.query.accountId) filter.fromAccountId = req.query.accountId;
      if (req.query.userId) filter.createdBy = req.query.userId;
    }

    const txs = await Transaction.find(filter)
      .populate('fromAccountId toAccountId', 'accountNumber')
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });

    return res.json(txs);
  } catch (err) {
    return res.status(500).json({ message: 'Erreur lors de la récupération des transactions', error: err.message });
  }
};

// ❌ On supprime l'export default