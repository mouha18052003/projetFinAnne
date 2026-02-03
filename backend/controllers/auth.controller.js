import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { comparePassword } from '../utils/hashPassword.js';
import auditService from '../services/audit.service.js';

/**
 * Génère un token JWT signé pour l'utilisateur
 */
const generateToken = (user) => {
  const payload = { sub: user._id.toString(), role: user.role };
  const options = { expiresIn: process.env.JWT_EXPIRES_IN || '1h' };
  
  // On signe le token avec une clé secrète connue seulement du serveur
  return jwt.sign(payload, process.env.JWT_SECRET, options);
};

/**
 * Logique de connexion (Login)
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validation des entrées
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    // 2. Recherche de l'utilisateur
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    // 3. Vérification du mot de passe (Haché)
    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    // 4. Mise à jour de la date de connexion
    user.lastLogin = new Date();
    await user.save();

    // 5. Création du Token
    const token = generateToken(user);

    // 6. Enregistrement dans l'audit (Tracer qui s'est connecté)
    await auditService.logAction({
      action: 'LOGIN',
      userId: user._id,
      entityType: 'User',
      entityId: user._id,
      details: { email: user.email, role: user.role },
    });

    // 7. Réponse finale
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erreur lors de la connexion', error: error.message });
  }
};

export default { 
  login 
};