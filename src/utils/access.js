// Règles d'accès à un incident selon le rôle
// - admin et superviseur : tous les incidents
// - technicien : les incidents qui lui sont affectés
// - utilisateur : les incidents qu'il a créés
exports.canAccess = (user, incident) => {
  if (['admin', 'superviseur'].includes(user.role)) return true;
  if (user.role === 'technicien') return incident.technicien_id === user.id;
  return incident.createur_id === user.id;
};
