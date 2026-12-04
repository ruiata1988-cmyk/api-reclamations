// Requêtes SQL du tableau de bord
const db = require('../config/db');

exports.dashboard = async () => {
  const totals = (await db.query(`
    SELECT COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE statut IN ('nouveau', 'assigne', 'en_cours'))::int AS en_cours,
           COUNT(*) FILTER (WHERE statut IN ('resolu', 'ferme'))::int AS resolus,
           COUNT(*) FILTER (WHERE statut = 'rejete')::int AS rejetes,
           COUNT(*) FILTER (WHERE technicien_id IS NULL AND statut = 'nouveau')::int AS non_affectes
    FROM incidents`)).rows[0];
  const parStatut = (await db.query(
    'SELECT statut, COUNT(*)::int AS nombre FROM incidents GROUP BY statut ORDER BY statut')).rows;
  const parPriorite = (await db.query(
    'SELECT priorite, COUNT(*)::int AS nombre FROM incidents GROUP BY priorite ORDER BY priorite')).rows;
  const parCategorie = (await db.query(`
    SELECT COALESCE(c.nom, 'Sans catégorie') AS categorie, COUNT(*)::int AS nombre
    FROM incidents i LEFT JOIN categories c ON c.id = i.categorie_id
    GROUP BY c.nom ORDER BY nombre DESC`)).rows;
  return { ...totals, par_statut: parStatut, par_priorite: parPriorite, par_categorie: parCategorie };
};

// Performances : incidents affectés, résolus et durée moyenne de résolution (en heures)
exports.technicians = async () =>
  (await db.query(`
    SELECT u.id, u.prenom || ' ' || u.nom AS technicien,
           COUNT(i.id)::int AS affectes,
           COUNT(i.id) FILTER (WHERE i.statut IN ('resolu', 'ferme'))::int AS resolus,
           COUNT(i.id) FILTER (WHERE i.statut IN ('assigne', 'en_cours'))::int AS en_cours,
           ROUND(AVG(EXTRACT(EPOCH FROM (i.resolved_at - i.created_at)) / 3600)
                 FILTER (WHERE i.resolved_at IS NOT NULL)::numeric, 1) AS duree_moyenne_heures
    FROM users u LEFT JOIN incidents i ON i.technicien_id = u.id
    WHERE u.role = 'technicien'
    GROUP BY u.id ORDER BY resolus DESC, u.nom`)).rows;
