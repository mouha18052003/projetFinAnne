import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import { hashPassword } from '../utils/hashPassword.js';

/**
 * Script d'initialisation pour créer le premier administrateur
 */
const initAdmin = async () => {
  try {
    // 1. Connexion à la base de données
    await connectDB();

    // 2. Récupération des identifiants depuis les variables d'environnement
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin1234!';

    // 3. Vérification si l'admin existe déjà
    let admin = await User.findOne({ email: adminEmail });

    if (!admin) {
      // 4. Hachage du mot de passe et création
      const hashed = await hashPassword(adminPassword);
      admin = await User.create({
        name: 'Default Admin',
        email: adminEmail,
        password: hashed,
        role: 'ADMIN',
      });
      console.log(' Utilisateur ADMIN créé avec succès.');
    } else {
      console.log(' L\'utilisateur ADMIN existe déjà.');
    }

    // 5. Affichage des informations dans la console (Utile au premier lancement)
    console.log('================================');
    console.log('   IDENTIFIANTS DE L\'ADMIN');
    console.log(`   Email    : ${adminEmail}`);
    console.log(`   Password : ${adminPassword}`);
    console.log('================================');

    // 6. Fermeture propre de la connexion
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(' Échec de l\'initialisation de l\'admin:', err);
    process.exit(1);
  }
};

// Exécution de la fonction
initAdmin();