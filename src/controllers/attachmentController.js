// Pièces jointes des réclamations
const path = require('path');
const Incident = require('../models/incidentModel');
const Attachment = require('../models/attachmentModel');
const history = require('../utils/history');
const { canAccess } = require('../utils/access');

// POST /api/incidents/:id/attachments  (champ « fichiers », 5 fichiers maximum)
exports.upload = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Réclamation introuvable.' });
    if (!canAccess(req.user, incident)) return res.status(403).json({ message: 'Accès interdit à cette réclamation.' });
    if (!req.files || req.files.length === 0) return res.status(400).json({ message: 'Aucun fichier reçu.' });

    const saved = [];
    for (const file of req.files) saved.push(await Attachment.create(incident.id, req.user.id, file));
    await history(incident.id, req.user.id, 'piece_jointe', { commentaire: `${saved.length} fichier(s) ajouté(s)` });
    res.status(201).json({ message: 'Pièce(s) jointe(s) ajoutée(s).', pieces_jointes: saved });
  } catch (err) { next(err); }
};

// GET /api/incidents/:id/attachments
exports.list = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Réclamation introuvable.' });
    if (!canAccess(req.user, incident)) return res.status(403).json({ message: 'Accès interdit à cette réclamation.' });
    res.json(await Attachment.findByIncident(incident.id));
  } catch (err) { next(err); }
};

// GET /api/attachments/:id/download
exports.download = async (req, res, next) => {
  try {
    const file = await Attachment.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'Fichier introuvable.' });
    const incident = await Incident.findById(file.incident_id);
    if (!canAccess(req.user, incident)) return res.status(403).json({ message: 'Accès interdit à ce fichier.' });
    res.download(path.join(__dirname, '..', '..', 'uploads', file.fichier), file.nom_original);
  } catch (err) { next(err); }
};
