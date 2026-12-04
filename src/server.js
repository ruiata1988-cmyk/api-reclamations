// Point d'entrée : vérifie la base de données puis démarre le serveur
require('dotenv').config();
const app = require('./app');
const db = require('./config/db');

const PORT = process.env.PORT || 3000;

db.query('SELECT NOW()')
  .then(() => {
    console.log('Connexion à PostgreSQL réussie.');
    app.listen(PORT, () => {
      console.log(`API démarrée sur http://localhost:${PORT}`);
      console.log(`Documentation Swagger : http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((err) => {
    console.error('Impossible de se connecter à PostgreSQL :', err.message);
    process.exit(1);
  });
