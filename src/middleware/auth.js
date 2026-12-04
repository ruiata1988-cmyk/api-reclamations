// Vérifie le jeton JWT et charge l'utilisateur connecté dans req.user
const jwt = require('jsonwebtoken');
const db = require('../config/db');

module.exports = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentification requise : jeton manquant.' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const { rows } = await db.query(
      'SELECT id, nom, prenom, email, role, actif FROM users WHERE id = $1', [payload.id]
    );
    if (!rows[0] || !rows[0].actif) {
      return res.status(401).json({ message: 'Compte introuvable ou désactivé.' });
    }
    req.user = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Jeton invalide ou expiré.' });
  }
};
