import Transaction from '../models/transaction.model.js';
import transactionService from '../services/transaction.service.js';
import { notarizeTransaction } from '../services/blockchain.service.js';

/**
 * Effectuer un dépôt (DEPOSIT)
 */
export const deposit = async (req, res) => {
  const { accountId, amount } = req.body;
  if (!accountId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Données invalides' });
  }

  try {
    const tx = await transactionService.performDeposit({ accountId, amount, user: req.user });
    
    // NOTARISATION : Enregistrement sur la blockchain
    notarizeTransaction(tx._id.toString(), tx.amount, tx.type).then(async (hash) => {
      if (hash) {
        tx.blockchainHash = hash;
        await tx.save();
      }
    });

    return res.status(201).json(tx);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

export const withdraw = async (req, res) => {
  const { accountId, amount } = req.body;
  if (!accountId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Données invalides' });
  }

  try {
    const tx = await transactionService.performWithdraw({ accountId, amount, user: req.user });

    // NOTARISATION
    notarizeTransaction(tx._id.toString(), tx.amount, tx.type).then(async (hash) => {
      if (hash) {
        tx.blockchainHash = hash;
        await tx.save();
      }
    });

    return res.status(201).json(tx);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

export const transfer = async (req, res) => {
  const { fromAccountId, toAccountId, amount } = req.body;
  if (!fromAccountId || !toAccountId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Données invalides' });
  }

  try {
    const tx = await transactionService.performTransfer({ fromAccountId, toAccountId, amount, user: req.user });

    // NOTARISATION
    notarizeTransaction(tx._id.toString(), tx.amount, tx.type).then(async (hash) => {
      if (hash) {
        tx.blockchainHash = hash;
        await tx.save();
      }
    });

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