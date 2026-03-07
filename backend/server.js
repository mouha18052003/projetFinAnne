import 'dotenv/config'; 
import http from 'http';
import app from './app.js'; 
import connectDB from './config/db.js'; 
import { connectSQL } from './config/sqlServer.js'; 
import { runAllETL, startETLCron } from './etl/etl.js';

const PORT = process.env.PORT || 5000;

(async () => {
  // Connexion à la base de données (Logique préservée)
  await connectDB();

  //connection a sqlServer
  await connectSQL();

   // ← AJOUT : Premier ETL au démarrage
  await runAllETL();

  // ← AJOUT : Puis automatique toutes les 10 min
  startETLCron();

  // Création du serveur HTTP avec l'instance Express (Logique préservée)
  const server = http.createServer(app);

  // Gestionnaire d'erreur pour le port déjà utilisé (Logique préservée)
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Retrying with port ${parseInt(PORT) + 1}...`);
      setTimeout(() => {
        server.close();
        server.listen(parseInt(PORT) + 1);
      }, 1000);
    }
  });

  // Lancement de l'écoute (Logique préservée)
  server.listen(PORT, () => {
    console.log(`Server running on port ${server.address().port}`);
  });
})();