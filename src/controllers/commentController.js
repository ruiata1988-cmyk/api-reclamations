// Commentaires : échanges entre l'utilisateur et le technicien
const Incident = require('../models/incidentModel');
const Comment = require('../models/commentModel');
const notify = require('../utils/notify');
const { canAccess } = require('../utils/access');

const load = async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) { res.status(404).json({ message: 'Réclamation introuvable.' }); return null; }
  if (!canAccess(req.user, incident)) { res.status(403).json({ message: 'Accès interdit à cette réclamation.' }); return null; }
  return incident;
};

// GET /api/incidents/:id/comments
exports.list = async (req, res, next) => {
  try {
    const incident = await load(req, res);
    if (!incident) return;
    res.json(await Comment.findByIncident(incident.id));
  } catch (err) { next(err); }
};

// POST /api/incidents/:id/comments
exports.create = async (req, res, next) => {
  try {
    const incident = await load(req, res);
    if (!incident) return;
    if (!req.body.contenu || !req.body.contenu.trim()) {
      return res.status(400).json({ message: 'Le commentaire ne peut pas être vide.' });
    }
    const comment = await Comment.create(incident.id, req.user.id, req.body.contenu.trim());
    // on prévient l'autre partie (créateur et/ou technicien)
    await notify([incident.createur_id, incident.technicien_id].filter((id) => id !== req.user.id), incident.id,
      `Nouveau commentaire de ${req.user.prenom} ${req.user.nom} sur la réclamation n°${incident.id}.`);
    res.status(201).json({ message: 'Commentaire ajouté.', comment });
  } catch (err) { next(err); }
};
