import bcrypt from 'bcrypt';

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);

/**
 * Hache un mot de passe en clair
 */
export const hashPassword = async (plainPassword) => { // Ajout de export
  return await bcrypt.hash(plainPassword, SALT_ROUNDS);
};

/**
 * Compare un mot de passe en clair avec un mot de passe haché en base
 */
export const comparePassword = async (plainPassword, hashedPassword) => { // Ajout de export
  return await bcrypt.compare(plainPassword, hashedPassword);
};

// Tu peux laisser l'export par défaut en bas si tu veux, 
// mais ce sont les "export const" qui corrigeront ton erreur.
export default { hashPassword, comparePassword };