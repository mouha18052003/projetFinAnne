import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    type: { 
      type: String, 
      // Harmonisation pour accepter les formats admin/agent
      enum: ['DEPOSIT', 'WITHDRAW', 'TRANSFER', 'Dépôt', 'Retrait', 'Transfert'], 
      required: true 
    },
    amount: { type: Number, required: true, min: 0 },
    fromAccountId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Account',
      // Requis seulement pour Transfert et Retrait
      required: function() { return this.type !== 'Dépôt' && this.type !== 'DEPOSIT'; } 
    },
    toAccountId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Account' 
    },
    // On garde createdBy pour correspondre à votre schéma existant
    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
  },
  { timestamps: true }
);

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;