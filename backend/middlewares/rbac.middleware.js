/**
 * Middleware pour restreindre l'accès à certains rôles spécifiques
 * @param {String|Array} roles - Le rôle ou la liste des rôles autorisés
 */
const requireRole = (roles) => {
  // 1. On s'assure que 'roles' est toujours un tableau, même si on n'en passe qu'un seul
  const allowed = Array.isArray(roles) ? roles : [roles];

  return (req, res, next) => {
    // 2. Vérification de sécurité : l'utilisateur est-il passé par le vigile (authMiddleware) ?
    if (!req.user) {
      return res.status(401).json({ message: 'Non authentifié' });
    }

    // 3. Vérification du grade : le rôle de l'utilisateur est-il dans la liste autorisée ?
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ message: 'Interdit : permissions insuffisantes' });
    }

    // 4. Tout est bon, on passe au contrôleur
    next();
  };
};

export default { requireRole };