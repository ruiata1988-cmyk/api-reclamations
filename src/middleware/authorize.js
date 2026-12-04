// Gestion des rôles et permissions : n'autorise que les rôles indiqués
// Exemple : authorize('admin', 'superviseur')
module.exports = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Accès interdit : droits insuffisants pour cette action.' });
  }
  next();
};
