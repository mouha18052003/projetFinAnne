import express from 'express';
import cors from 'cors';
import morgan from 'morgan'; // Très utile pour voir les requêtes dans la console
import routes from './routes/index.js'; // N'oublie pas l'extension .js

const app = express();

// --- MIDDLEWARES ---

// Autorise ton Frontend React (port 5173) à parler au Backend (port 5000)
app.use(cors());

// Permet de lire les données JSON envoyées par le formulaire de Login (req.body)
app.use(express.json());

// Affiche les logs des requêtes dans le terminal (ex: GET /api/auth 200)
app.use(morgan('dev'));

// --- ROUTES ---

// Route de test pour vérifier si le serveur répond
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is healthy' });
});

// Branchement de tes routes principales
app.use('/api', routes);

// --- GESTION D'ERREURS CENTRALISÉE ---

// Si une erreur survient dans une route, elle finit ici
app.use((err, req, res, next) => {
  console.error(' Error Log:', err.stack); // .stack donne plus de détails que .log
  const status = err.status || 500;
  res.status(status).json({ 
    success: false,
    message: err.message || 'Internal server error' 
  });
});

// EXPORT : On donne l'objet "app" au fichier server.js
export default app;