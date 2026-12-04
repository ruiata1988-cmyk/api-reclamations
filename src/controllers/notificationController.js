// Notifications de l'utilisateur connecté
const Notification = require('../models/notificationModel');

// GET /api/notifications?non_lues=true
exports.list = async (req, res, next) => {
  try { res.json(await Notification.findByUser(req.user.id, req.query.non_lues === 'true')); } catch (err) { next(err); }
};

// PATCH /api/notifications/:id/read
exports.markRead = async (req, res, next) => {
  try {
    const notif = await Notification.markRead(req.params.id, req.user.id);
    if (!notif) return res.status(404).json({ message: 'Notification introuvable.' });
    res.json({ message: 'Notification marquée comme lue.', notification: notif });
  } catch (err) { next(err); }
};

// PATCH /api/notifications/read-all
exports.markAllRead = async (req, res, next) => {
  try { res.json({ message: 'Toutes les notifications sont lues.', nombre: await Notification.markAllRead(req.user.id) }); }
  catch (err) { next(err); }
};
