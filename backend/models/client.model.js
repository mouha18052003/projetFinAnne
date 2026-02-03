import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema(
  {
    fullName: { 
      type: String, 
      required: true, 
      trim: true 
    },
    phone: { 
      type: String, 
      trim: true 
    },
    email: { 
      type: String, 
      required: true, 
      lowercase: true, 
      trim: true, 
      unique: true 
    },
    address: { 
      type: String, 
      trim: true 
    },
    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
  },
  { 
    // Utilisation de la syntaxe simplifiée native de Mongoose
    timestamps: true 
  }
);

const Client = mongoose.model('Client', clientSchema);

export default Client;