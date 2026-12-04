// Crée un compte de démonstration pour chaque rôle (mot de passe : Passer123)
require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('../src/config/db');

const comptes = [
  ['Admin', 'Principal', 'admin@reclam.sn', 'admin'],
  ['Superviseur', 'Awa', 'superviseur@reclam.sn', 'superviseur'],
  ['Technicien', 'Moussa', 'tech1@reclam.sn', 'technicien'],
  ['Technicien', 'Fatou', 'tech2@reclam.sn', 'technicien'],
  ['Utilisateur', 'Rui', 'user@reclam.sn', 'utilisateur'],
];

(async () => {
  try {
    const hash = await bcrypt.hash('Passer123', 10);
    for (const [nom, prenom, email, role] of comptes) {
      await db.query(
        `INSERT INTO users (nom, prenom, email, password_hash, role)
         VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
        [nom, prenom, email, hash, role]
      );
      console.log(`Compte ${role.padEnd(12)} : ${email} / Passer123`);
    }
  } catch (err) {
    console.error('Erreur :', err.message);
  } finally {
    await db.end();
  }
})();
