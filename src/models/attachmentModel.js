// Requêtes SQL sur les pièces jointes
const db = require('../config/db');

exports.create = async (incidentId, auteurId, file) =>
  (await db.query(
    `INSERT INTO attachments (incident_id, fichier, nom_original, type_mime, taille, auteur_id)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [incidentId, file.filename, file.originalname, file.mimetype, file.size, auteurId]
  )).rows[0];

exports.findByIncident = async (incidentId) =>
  (await db.query(
    'SELECT id, nom_original, type_mime, taille, created_at FROM attachments WHERE incident_id = $1 ORDER BY id',
    [incidentId]
  )).rows;

exports.findById = async (id) => (await db.query('SELECT * FROM attachments WHERE id = $1', [id])).rows[0];
