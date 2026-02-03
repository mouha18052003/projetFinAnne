import mongoose from 'mongoose'; 

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['ADMIN', 'USER'], default: 'USER' },
    status: { type: String, enum: ['ACTIVE', 'SUSPENDED'], default: 'ACTIVE' }, // Nouveau champ
    lastLogin: { type: Date },
  },
  { timestamps: true } // Syntaxe simplifiée
);

const User = mongoose.model('User', userSchema);
export default User;