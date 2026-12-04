// Requêtes SQL sur les commentaires
const db = require('../config/db');

exports.findByIncident = async (incidentId) =>
  (await db.query(
    `SELECT c.id, c.contenu, c.created_at, u.id AS auteur_id,
            u.prenom || ' ' || u.nom AS auteur, u.role
     FROM comments c LEFT JOIN users u ON u.id = c.auteur_id
     WHERE c.incident_id = $1 ORDER BY c.created_at`,
    [incidentId]
  )).rows;

exports.create = async (incidentId, auteurId, contenu) =>
  (await db.query(
    'INSERT INTO comments (incident_id, auteur_id, contenu) VALUES ($1, $2, $3) RETURNING *',
    [incidentId, auteurId, contenu]
  )).rows[0];
