// Requêtes SQL sur les incidents et leur historique
const db = require('../config/db');

const SELECT = `
  SELECT i.*, c.nom AS categorie,
         u.prenom || ' ' || u.nom AS createur,
         t.prenom || ' ' || t.nom AS technicien
  FROM incidents i
  LEFT JOIN categories c ON c.id = i.categorie_id
  JOIN users u ON u.id = i.createur_id
  LEFT JOIN users t ON t.id = i.technicien_id`;

// Liste filtrée selon le rôle et les filtres facultatifs (statut, priorité)
exports.findAll = async (user, { statut, priorite } = {}) => {
  const where = [];
  const params = [];
  if (user.role === 'utilisateur') { params.push(user.id); where.push(`i.createur_id = $${params.length}`); }
  if (user.role === 'technicien') { params.push(user.id); where.push(`i.technicien_id = $${params.length}`); }
  if (statut) { params.push(statut); where.push(`i.statut = $${params.length}`); }
  if (priorite) { params.push(priorite); where.push(`i.priorite = $${params.length}`); }
  const sql = `${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY CASE i.priorite WHEN 'critique' THEN 1 WHEN 'haute' THEN 2 WHEN 'moyenne' THEN 3 ELSE 4 END,
             i.created_at DESC`;
  return (await db.query(sql, params)).rows;
};

exports.findById = async (id) => (await db.query(`${SELECT} WHERE i.id = $1`, [id])).rows[0];

exports.create = async (createurId, { titre, description, categorie_id, priorite }) =>
  (await db.query(
    `INSERT INTO incidents (titre, description, categorie_id, priorite, createur_id)
     VALUES ($1, $2, $3, COALESCE($4, 'moyenne'), $5) RETURNING id`,
    [titre, description, categorie_id || null, priorite || null, createurId]
  )).rows[0].id;

exports.update = (id, { titre, description, categorie_id }) =>
  db.query(
    `UPDATE incidents SET titre = $1, description = $2, categorie_id = $3, updated_at = NOW() WHERE id = $4`,
    [titre, description, categorie_id || null, id]
  );

exports.assign = (id, technicienId) =>
  db.query(
    `UPDATE incidents SET technicien_id = $1, statut = 'assigne', updated_at = NOW() WHERE id = $2`,
    [technicienId, id]
  );

exports.setStatus = (id, statut) =>
  db.query(
    `UPDATE incidents SET statut = $1, updated_at = NOW(),
       resolved_at = CASE WHEN $3::boolean THEN NOW() ELSE resolved_at END
     WHERE id = $2`,
    [statut, id, statut === 'resolu']
  );

exports.setPriority = (id, priorite) =>
  db.query('UPDATE incidents SET priorite = $1, updated_at = NOW() WHERE id = $2', [priorite, id]);

exports.remove = (id) => db.query('DELETE FROM incidents WHERE id = $1', [id]);

exports.history = async (id) =>
  (await db.query(
    `SELECT h.id, h.action, h.ancien_statut, h.nouveau_statut, h.commentaire, h.created_at,
            u.prenom || ' ' || u.nom AS auteur, u.role
     FROM interventions h LEFT JOIN users u ON u.id = h.auteur_id
     WHERE h.incident_id = $1 ORDER BY h.created_at`,
    [id]
  )).rows;

exports.categories = async () => (await db.query('SELECT * FROM categories ORDER BY nom')).rows;
