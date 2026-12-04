// Configuration de l'application Express
const path = require('path');
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const multer = require('multer');

const app = express();

app.use(cors());
app.use(express.json());

// Page d'accueil : vérifie rapidement que l'API répond
app.get('/', (req, res) => {
  res.json({ message: 'API de gestion des réclamations et incidents', documentation: '/api-docs' });
});

// Documentation Swagger / OpenAPI
const openapi = YAML.load(path.join(__dirname, 'docs', 'openapi.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

// Services REST
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/incidents', require('./routes/incidentRoutes'));
app.use('/api/attachments', require('./routes/attachmentRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));

// Route inconnue
app.use((req, res) => res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` }));

// Gestion centralisée des erreurs
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ message: `Fichier refusé : ${err.message}` });
  if (err.status === 400) return res.status(400).json({ message: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Le corps de la requête n\'est pas un JSON valide.' });
  if (err.code === '22P02') return res.status(400).json({ message: 'Identifiant ou valeur invalide.' });
  if (err.code === '23503') return res.status(400).json({ message: 'Référence inexistante (catégorie, utilisateur…).' });
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur.' });
});

module.exports = app;
