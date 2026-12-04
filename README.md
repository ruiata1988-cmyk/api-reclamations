# API REST de gestion des réclamations et incidents

Projet du module **Architectures Orientées Services** (EC2LT), enseignant : M. Ahamadi Nasry.
Réalisé par **ATA JUNIOR Rui**.

L'API permet de déclarer des réclamations, de les affecter à des techniciens, de suivre leur
traitement, d'échanger des commentaires, de recevoir des notifications et de consulter un
tableau de bord.

## Technologies

Node.js, Express.js, PostgreSQL (module `pg`), JWT, bcrypt, Multer, Swagger/OpenAPI, Postman, Git/GitHub.

## Installation rapide

```bash
# 1. Base de données
sudo -u postgres psql -c "CREATE USER rec_user WITH PASSWORD 'rec_pass';"
sudo -u postgres psql -c "CREATE DATABASE reclamations_db OWNER rec_user;"
psql -h localhost -U rec_user -d reclamations_db -f database/schema.sql

# 2. Dépendances et configuration
npm install
cp .env.example .env

# 3. Comptes de démonstration puis démarrage
npm run seed
npm run dev
```

- API : http://localhost:3000
- Documentation Swagger : http://localhost:3000/api-docs
- Collection Postman : `postman/API-Reclamations.postman_collection.json`

## Comptes de démonstration (mot de passe : `Passer123`)

| Rôle           | E-mail                  |
|----------------|-------------------------|
| Administrateur | admin@reclam.sn         |
| Superviseur    | superviseur@reclam.sn   |
| Technicien     | tech1@reclam.sn, tech2@reclam.sn |
| Utilisateur    | user@reclam.sn          |

## Organisation du code

```
src/
├── app.js            configuration d'Express, Swagger, gestion des erreurs
├── server.js         démarrage du serveur
├── config/db.js      connexion PostgreSQL (pool pg)
├── routes/           URL de chaque service
├── controllers/      règles métier (vérifications, droits, notifications)
├── models/           requêtes SQL
├── middleware/       authentification JWT, contrôle des rôles, upload
├── utils/            notifications, historique, droits d'accès
└── docs/openapi.yaml documentation Swagger
database/
├── schema.sql        création des 7 tables
└── seed.js           comptes de démonstration
```

## Cycle de vie d'une réclamation

`nouveau` → `assigne` (superviseur) → `en_cours` (technicien) → `resolu` (technicien) → `ferme` (utilisateur).
Le superviseur ou l'administrateur peut aussi `rejeter` une réclamation.

Dépôt GitHub : https://github.com/ruiata1988-cmyk/api-reclamations
