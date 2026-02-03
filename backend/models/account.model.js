import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema(
  {
    accountNumber: { 
      type: String, 
      required: true, 
      unique: true 
    },
    balance: { 
      type: Number, 
      required: true, 
      default: 0 
    },
    clientId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Client', 
      required: true 
    },
    status: { 
      type: String, 
      enum: ['ACTIVE', 'BLOCKED'], 
      default: 'ACTIVE' 
    },
  },
  { 
    // Utilisation de la syntaxe simplifiée pour createdAt et updatedAt
    timestamps: true 
  }
);

const Account = mongoose.model('Account', accountSchema);
export default Account;