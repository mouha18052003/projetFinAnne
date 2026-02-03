/**
 * Génère un numéro de compte aléatoire de 10 chiffres.
 * Exemple : "4829304857"
 */
const generateAccountNumber = () => {
  // Génère un nombre entre 1 000 000 000 et 9 999 999 999
  const random = Math.floor(1000000000 + Math.random() * 9000000000);
  return String(random);
};

export default generateAccountNumber;