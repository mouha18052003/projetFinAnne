import mongoose from 'mongoose';
import Account from '../models/account.model.js';
import Transaction from '../models/transaction.model.js';
import auditService from './audit.service.js';

/**
 * Effectuer un dépôt (DEPOSIT)
 */
const performDeposit = async ({ accountId, amount, user }) => {
  if (amount <= 0) throw new Error('Le montant doit être supérieur à zéro');

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const account = await Account.findById(accountId).session(session);
    if (!account || account.status !== 'ACTIVE') {
      throw new Error('Compte introuvable ou inactif');
    }

    account.balance += amount;
    await account.save({ session });

    const tx = await Transaction.create([
      {
        type: 'DEPOSIT',
        amount,
        fromAccountId: account._id,
        createdBy: user._id,
      },
    ], { session });

    await auditService.logAction({
      action: 'CREATE_TRANSACTION',
      userId: user._id,
      entityType: 'Transaction',
      entityId: tx[0]._id,
      details: { type: 'DEPOSIT', accountId: account._id, amount },
    });

    await session.commitTransaction();
    session.endSession();
    return tx[0];
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};

/**
 * Effectuer un retrait (WITHDRAW)
 */
const performWithdraw = async ({ accountId, amount, user }) => {
  if (amount <= 0) throw new Error('Le montant doit être supérieur à zéro');

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const account = await Account.findById(accountId).session(session);
    if (!account || account.status !== 'ACTIVE') {
      throw new Error('Compte introuvable ou inactif');
    }

    if (account.balance < amount) {
      throw new Error('Solde insuffisant');
    }

    account.balance -= amount;
    await account.save({ session });

    const tx = await Transaction.create([
      {
        type: 'WITHDRAW',
        amount,
        fromAccountId: account._id,
        createdBy: user._id,
      },
    ], { session });

    await auditService.logAction({
      action: 'CREATE_TRANSACTION',
      userId: user._id,
      entityType: 'Transaction',
      entityId: tx[0]._id,
      details: { type: 'WITHDRAW', accountId: account._id, amount },
    });

    await session.commitTransaction();
    session.endSession();
    return tx[0];
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};

/**
 * Effectuer un virement (TRANSFER)
 */
const performTransfer = async ({ fromAccountId, toAccountId, amount, user }) => {
  if (amount <= 0) throw new Error('Le montant doit être supérieur à zéro');
  if (fromAccountId === toAccountId) throw new Error('Impossible de transférer vers le même compte');

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const from = await Account.findById(fromAccountId).session(session);
    const to = await Account.findById(toAccountId).session(session);

    if (!from || !to || from.status !== 'ACTIVE' || to.status !== 'ACTIVE') {
      throw new Error('Un ou plusieurs comptes sont introuvables ou inactifs');
    }

    if (from.balance < amount) {
      throw new Error('Solde insuffisant sur le compte émetteur');
    }

    from.balance -= amount;
    to.balance += amount;

    await from.save({ session });
    await to.save({ session });

    const tx = await Transaction.create([
      {
        type: 'TRANSFER',
        amount,
        fromAccountId: from._id,
        toAccountId: to._id,
        createdBy: user._id,
      },
    ], { session });

    await auditService.logAction({
      action: 'CREATE_TRANSACTION',
      userId: user._id,
      entityType: 'Transaction',
      entityId: tx[0]._id,
      details: { type: 'TRANSFER', fromAccountId: from._id, toAccountId: to._id, amount },
    });

    await session.commitTransaction();
    session.endSession();
    return tx[0];
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};

// Export par défaut unique
export default {
  performDeposit,
  performWithdraw,
  performTransfer
};