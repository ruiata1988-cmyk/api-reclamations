// Gestion des réclamations et des interventions
const Incident = require('../models/incidentModel');
const User = require('../models/userModel');
const Attachment = require('../models/attachmentModel');
const notify = require('../utils/notify');
const history = require('../utils/history');
const { canAccess } = require('../utils/access');

const PRIORITES = ['basse', 'moyenne', 'haute', 'critique'];
const STATUTS = ['nouveau', 'assigne', 'en_cours', 'resolu', 'ferme', 'rejete'];

// Charge l'incident et vérifie que l'utilisateur y a accès
const load = async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) { res.status(404).json({ message: 'Réclamation introuvable.' }); return null; }
  if (!canAccess(req.user, incident)) { res.status(403).json({ message: 'Accès interdit à cette réclamation.' }); return null; }
  return incident;
};

// GET /api/incidents/categories
exports.categories = async (req, res, next) => {
  try { res.json(await Incident.categories()); } catch (err) { next(err); }
};

// POST /api/incidents
exports.create = async (req, res, next) => {
  try {
    const { titre, description, priorite } = req.body;
    if (!titre || !description) return res.status(400).json({ message: 'Le titre et la description sont obligatoires.' });
    if (priorite && !PRIORITES.includes(priorite)) {
      return res.status(400).json({ message: `Priorité invalide (${PRIORITES.join(', ')}).` });
    }
    const id = await Incident.create(req.user.id, req.body);
    await history(id, req.user.id, 'creation', { nouveau: 'nouveau', commentaire: 'Réclamation créée' });
    await notify(await User.adminIds(), id, `Nouvelle réclamation n°${id} : « ${titre} »`);
    res.status(201).json({ message: 'Réclamation enregistrée.', incident: await Incident.findById(id) });
  } catch (err) { next(err); }
};

// GET /api/incidents?statut=&priorite=
exports.list = async (req, res, next) => {
  try { res.json(await Incident.findAll(req.user, req.query)); } catch (err) { next(err); }
};

// GET /api/incidents/:id  (avec pièces jointes)
exports.getOne = async (req, res, next) => {
  try {
    const incident = await load(req, res);
    if (!incident) return;
    res.json({ ...incident, pieces_jointes: await Attachment.findByIncident(incident.id) });
  } catch (err) { next(err); }
};

// PUT /api/incidents/:id : le créateur corrige sa réclamation tant qu'elle n'est pas prise en charge
exports.update = async (req, res, next) => {
  try {
    const incident = await load(req, res);
    if (!incident) return;
    if (incident.createur_id !== req.user.id || incident.statut !== 'nouveau') {
      return res.status(403).json({ message: 'Seul le créateur peut modifier une réclamation encore au statut « nouveau ».' });
    }
    const { titre, description } = req.body;
    if (!titre || !description) return res.status(400).json({ message: 'Le titre et la description sont obligatoires.' });
    await Incident.update(incident.id, req.body);
    await history(incident.id, req.user.id, 'modification', { commentaire: 'Réclamation modifiée par le créateur' });
    res.json({ message: 'Réclamation modifiée.', incident: await Incident.findById(incident.id) });
  } catch (err) { next(err); }
};

// PATCH /api/incidents/:id/assign  (superviseur, admin)
exports.assign = async (req, res, next) => {
  try {
    const incident = await load(req, res);
    if (!incident) return;
    const tech = await User.findById(req.body.technicien_id);
    if (!tech || tech.role !== 'technicien' || !tech.actif) {
      return res.status(400).json({ message: 'Le technicien indiqué est introuvable ou inactif.' });
    }
    if (['ferme', 'rejete'].includes(incident.statut)) {
      return res.status(400).json({ message: 'Impossible d\'affecter une réclamation fermée ou rejetée.' });
    }
    await Incident.assign(incident.id, tech.id);
    await history(incident.id, req.user.id, 'affectation', {
      ancien: incident.statut, nouveau: 'assigne', commentaire: `Affectée à ${tech.prenom} ${tech.nom}`,
    });
    await notify([tech.id], incident.id, `La réclamation n°${incident.id} vous a été affectée.`);
    await notify([incident.createur_id], incident.id, `Votre réclamation n°${incident.id} a été prise en charge par un technicien.`);
    res.json({ message: 'Réclamation affectée.', incident: await Incident.findById(incident.id) });
  } catch (err) { next(err); }
};

// PATCH /api/incidents/:id/status
// - technicien : en_cours, resolu (sur ses réclamations)
// - utilisateur : ferme (confirme la résolution de sa réclamation)
// - superviseur, admin : tous les statuts
exports.changeStatus = async (req, res, next) => {
  try {
    const incident = await load(req, res);
    if (!incident) return;
    const { statut, commentaire } = req.body;
    if (!STATUTS.includes(statut)) return res.status(400).json({ message: `Statut invalide (${STATUTS.join(', ')}).` });

    const role = req.user.role;
    const allowed =
      ['admin', 'superviseur'].includes(role) ||
      (role === 'technicien' && ['en_cours', 'resolu'].includes(statut)) ||
      (role === 'utilisateur' && statut === 'ferme' && incident.statut === 'resolu');
    if (!allowed) return res.status(403).json({ message: 'Vous ne pouvez pas appliquer ce statut.' });

    await Incident.setStatus(incident.id, statut);
    await history(incident.id, req.user.id, 'changement_statut', { ancien: incident.statut, nouveau: statut, commentaire });
    await notify([incident.createur_id, incident.technicien_id].filter((id) => id !== req.user.id), incident.id,
      `Réclamation n°${incident.id} : statut « ${incident.statut} » → « ${statut} ».`);
    res.json({ message: 'Statut mis à jour.', incident: await Incident.findById(incident.id) });
  } catch (err) { next(err); }
};

// PATCH /api/incidents/:id/priority  (superviseur, admin)
exports.changePriority = async (req, res, next) => {
  try {
    const incident = await load(req, res);
    if (!incident) return;
    const { priorite } = req.body;
    if (!PRIORITES.includes(priorite)) return res.status(400).json({ message: `Priorité invalide (${PRIORITES.join(', ')}).` });
    await Incident.setPriority(incident.id, priorite);
    await history(incident.id, req.user.id, 'changement_priorite', { commentaire: `Priorité : ${incident.priorite} → ${priorite}` });
    await notify([incident.technicien_id], incident.id, `Réclamation n°${incident.id} : priorité passée à « ${priorite} ».`);
    res.json({ message: 'Priorité mise à jour.', incident: await Incident.findById(incident.id) });
  } catch (err) { next(err); }
};

// GET /api/incidents/:id/history
exports.history = async (req, res, next) => {
  try {
    const incident = await load(req, res);
    if (!incident) return;
    res.json(await Incident.history(incident.id));
  } catch (err) { next(err); }
};

// DELETE /api/incidents/:id  (admin)
exports.remove = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Réclamation introuvable.' });
    await Incident.remove(incident.id);
    res.json({ message: 'Réclamation supprimée.' });
  } catch (err) { next(err); }
};
