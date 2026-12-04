// Enregistre une action dans l'historique des interventions
const db = require('../config/db');

module.exports = (incidentId, auteurId, action, { ancien = null, nouveau = null, commentaire = null } = {}) =>
  db.query(
    `INSERT INTO interventions (incident_id, auteur_id, action, ancien_statut, nouveau_statut, commentaire)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [incidentId, auteurId, action, ancien, nouveau, commentaire]
  );
