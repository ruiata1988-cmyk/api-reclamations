// Requêtes SQL sur les notifications
const db = require('../config/db');

exports.findByUser = async (userId, onlyUnread) =>
  (await db.query(
    `SELECT * FROM notifications WHERE user_id = $1 ${onlyUnread ? 'AND lu = FALSE' : ''}
     ORDER BY created_at DESC`,
    [userId]
  )).rows;

exports.markRead = async (id, userId) =>
  (await db.query(
    'UPDATE notifications SET lu = TRUE WHERE id = $1 AND user_id = $2 RETURNING *', [id, userId]
  )).rows[0];

exports.markAllRead = async (userId) =>
  (await db.query('UPDATE notifications SET lu = TRUE WHERE user_id = $1 AND lu = FALSE', [userId])).rowCount;
