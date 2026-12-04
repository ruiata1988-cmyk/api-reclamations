// Tableau de bord et statistiques (superviseur, admin)
const Stats = require('../models/statsModel');

// GET /api/stats/dashboard
exports.dashboard = async (req, res, next) => {
  try { res.json(await Stats.dashboard()); } catch (err) { next(err); }
};

// GET /api/stats/technicians
exports.technicians = async (req, res, next) => {
  try { res.json(await Stats.technicians()); } catch (err) { next(err); }
};
