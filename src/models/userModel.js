// Requêtes SQL sur la table users
const db = require('../config/db');

const FIELDS = 'id, nom, prenom, email, telephone, role, actif, created_at';

exports.findByEmail = async (email) =>
  (await db.query('SELECT * FROM users WHERE email = $1', [email])).rows[0];

exports.findById = async (id) =>
  (await db.query(`SELECT ${FIELDS} FROM users WHERE id = $1`, [id])).rows[0];

exports.findHashById = async (id) =>
  (await db.query('SELECT password_hash FROM users WHERE id = $1', [id])).rows[0];

exports.findAll = async (role) => {
  const { rows } = role
    ? await db.query(`SELECT ${FIELDS} FROM users WHERE role = $1 ORDER BY nom, prenom`, [role])
    : await db.query(`SELECT ${FIELDS} FROM users ORDER BY role, nom, prenom`);
  return rows;
};

exports.create = async ({ nom, prenom, email, telephone, passwordHash, role = 'utilisateur' }) =>
  (await db.query(
    `INSERT INTO users (nom, prenom, email, telephone, password_hash, role)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${FIELDS}`,
    [nom, prenom, email, telephone || null, passwordHash, role]
  )).rows[0];

exports.updateProfile = async (id, { nom, prenom, telephone }) =>
  (await db.query(
    `UPDATE users SET nom = $1, prenom = $2, telephone = $3 WHERE id = $4 RETURNING ${FIELDS}`,
    [nom, prenom, telephone || null, id]
  )).rows[0];

exports.updatePassword = (id, passwordHash) =>
  db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, id]);

exports.updateRole = async (id, role) =>
  (await db.query(`UPDATE users SET role = $1 WHERE id = $2 RETURNING ${FIELDS}`, [role, id])).rows[0];

exports.updateStatus = async (id, actif) =>
  (await db.query(`UPDATE users SET actif = $1 WHERE id = $2 RETURNING ${FIELDS}`, [actif, id])).rows[0];

exports.adminIds = async () =>
  (await db.query("SELECT id FROM users WHERE role IN ('admin', 'superviseur') AND actif")).rows.map((r) => r.id);
