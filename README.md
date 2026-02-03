# Bank Simulator – Plateforme de transactions bancaires (SIMULÉE)

Plateforme full-stack de simulation de transactions bancaires pour usage pédagogique et comme base d’alimentation d’un Data Warehouse.

- **Frontend** : React + Vite + TailwindCSS
- **Backend** : Node.js + Express.js
- **Base de données** : MongoDB (Mongoose)
- **Auth** : JWT
- **Sécurité** : RBAC (ADMIN / USER)

## 1. Architecture du backend

Dossier : `backend/`

```text
backend/
  config/db.js
  controllers/
  models/
  routes/
  middlewares/
  services/
  utils/
  app.js
  server.js
  initAdmin.js
  .env (à créer à partir de .env.example)
```

### Collections MongoDB

- **User** : `_id`, `name`, `email`, `password`, `role (ADMIN/USER)`, `createdAt`, `lastLogin`
- **Account** : `_id`, `accountNumber`, `balance`, `clientId (User)`, `status`, `createdAt`
- **Transaction** : `_id`, `type`, `amount`, `fromAccountId`, `toAccountId?`, `createdBy`, `createdAt`
- **AuditLog** : `_id`, `action`, `userId`, `entityType`, `entityId`, `timestamp`, `details`

### API principale (REST)

- `POST /api/auth/login` — login email/mot de passe, retourne JWT + user
- Routes ADMIN (JWT + rôle ADMIN) :
  - `POST /api/admin/users` — créer un utilisateur bancaire
  - `POST /api/admin/accounts` — créer un compte bancaire pour un user
  - `GET /api/admin/transactions` — toutes les transactions
  - `GET /api/admin/audit-logs` — logs d’audit
- Routes USER/ADMIN (JWT) :
  - `GET /api/accounts` — comptes (USER: les siens, ADMIN: filtrable)
  - `GET /api/accounts/:id` — détail compte avec contrôle d’accès
  - `POST /api/transactions/deposit` — dépôt
  - `POST /api/transactions/withdraw` — retrait
  - `POST /api/transactions/transfer` — virement
  - `GET /api/transactions` — historique (USER: les siens, ADMIN: tous)

Chaque action critique est auditée dans `AuditLog`.

## 2. Démarrage du backend

```bash
cd backend
cp .env.example .env   # sous Windows: copy .env.example .env
# éditer .env pour ajuster MONGO_URI, JWT_SECRET, etc.

npm install            # déjà fait si vous avez suivi la génération, sinon exécuter
npm run init:admin     # crée l’utilisateur ADMIN par défaut et affiche ses identifiants
npm start              # lance le serveur sur le port défini (par défaut 5000)
```

Endpoints de test rapides :

- `GET http://localhost:5000/health` -> `{ status: "ok" }`
- `POST http://localhost:5000/api/auth/login` avec l’email/mot de passe ADMIN

## 3. Démarrage du frontend

Dossier : `frontend/`

```bash
cd frontend
npm install        # déjà fait si vous avez suivi la génération, sinon exécuter
npm run dev        # démarre Vite (par défaut sur http://localhost:3000)
```

Le proxy Vite est configuré pour rediriger `/api` vers `http://localhost:5000`.

## 4. Frontend – Pages et rôles

- **Login** (`/login`) : formulaire email/mot de passe, récupère un JWT via `/api/auth/login`.
- **Dashboard ADMIN** (`/admin`) : résumé des transactions.
- **Comptes ADMIN** (`/admin/accounts`) : liste de tous les comptes.
- **Transactions ADMIN** (`/admin/transactions`) : vue globale des transactions.
- **Audit ADMIN** (`/admin/audit`) : vue sur les `AuditLog`.
- **Dashboard USER** (`/user`) : résumé des comptes et solde total.
- **Comptes USER** (`/user/accounts`) : liste de ses comptes.
- **Transactions USER** (`/user/transactions`) : formulaire de dépôt / retrait / virement.
- **Historique USER** (`/user/history`) : historique de ses transactions.

Les routes sont protégées par un composant `ProtectedRoute` qui vérifie :

- présence d’un JWT
- rôle (`ADMIN` ou `USER`) selon le préfixe de route.

## 5. Script d’initialisation ADMIN

Le script `backend/initAdmin.js` :

- se connecte à MongoDB avec la même config que le serveur
- vérifie si un utilisateur ADMIN avec l’email `DEFAULT_ADMIN_EMAIL` existe
- sinon, en crée un avec `DEFAULT_ADMIN_PASSWORD` (hashé avec bcrypt)
- affiche les identifiants dans la console

Variables dans `.env.example` :

```env
MONGO_URI=mongodb://localhost:27017/bank_simulator
JWT_SECRET=super-secret-jwt-key
JWT_EXPIRES_IN=1h
PORT=5000
BCRYPT_SALT_ROUNDS=10
DEFAULT_ADMIN_EMAIL=admin@example.com
DEFAULT_ADMIN_PASSWORD=Admin1234!
```

## 6. Sécurité & bonnes pratiques (niveau universitaire)

- **Password hashing** : bcrypt avec salt configurable.
- **JWT** :
  - signature avec `JWT_SECRET`
  - payload minimal (`sub`, `role`)
  - durée de vie configurable (`JWT_EXPIRES_IN`).
- **RBAC** : middleware backend `requireRole` + `ProtectedRoute` côté React.
- **Traçabilité** :
  - chaque login, création de user, création de compte et transaction crée un `AuditLog`.
  - les transactions créent aussi un document `Transaction` avec références ObjectId.
- **Séparation des responsabilités** :
  - contrôleurs = logique HTTP (req/res)
  - services = logique métier (transactions, audit)
  - modèles = persistance MongoDB
  - middlewares = cross-cutting (auth, RBAC, erreurs)

## 7. Utilisation type (scénario)

1. Lancer MongoDB localement.
2. Lancer le backend (`npm start` dans `backend/`).
3. Lancer le script `npm run init:admin` pour créer l’ADMIN.
4. Lancer le frontend (`npm run dev` dans `frontend/`).
5. Se connecter en tant qu’ADMIN (email/mot de passe affichés par le script).
6. Créer des utilisateurs et comptes via les endpoints ADMIN (via Postman/Insomnia) ou en ajoutant plus tard des écrans d’admin dédiés.
7. Se connecter en tant que USER pour effectuer des dépôts, retraits et virements, puis consulter l’historique.

Cela fournit une base propre et extensible pour des exercices d’architecture, de sécurité et d’alimentation de Data Warehouse (extraction des collections `Transaction` et `AuditLog`).
