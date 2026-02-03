import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

const authMiddleware = async (req, res, next) => {
  // 1. Récupération du header "Authorization"
  const authHeader = req.headers.authorization;

  // 2. Vérification du format "Bearer <token>"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Header d\'autorisation manquant ou invalide' });
  }

  // 3. Extraction du token
  const token = authHeader.split(' ')[1];

  try {
    // 4. Vérification du Token avec la clé secrète
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Recherche de l'utilisateur en ignorant le mot de passe
    const user = await User.findById(payload.sub).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Utilisateur non trouvé' });
    }

    // 6. Injection de l'utilisateur dans la requête
    req.user = user;

    // 7. On passe à la suite (le contrôleur)
    next();
  } catch (err) {
    console.error('Erreur de vérification JWT :', err.message);
    return res.status(401).json({ message: 'Token invalide ou expiré' });
  }
};

export default authMiddleware;