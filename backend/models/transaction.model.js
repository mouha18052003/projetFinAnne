import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    type: { 
      type: String, 
      enum: ['DEPOSIT', 'WITHDRAW', 'TRANSFER', 'Dépôt', 'Retrait', 'Transfert'], 
      required: true 
    },
    amount: { type: Number, required: true, min: 0 },
    fromAccountId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Account',
      required: function() { return this.type !== 'Dépôt' && this.type !== 'DEPOSIT'; } 
    },
    toAccountId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Account' 
    },
    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    // Stockage du hash de la transaction Polygon
    blockchainHash: { type: String, default: null },
  },
  { timestamps: true }
);

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;