const router = require('express').Router();
const ctrl = require('../controllers/statsController');
const requireAuth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(requireAuth, authorize('admin', 'superviseur'));
router.get('/dashboard', ctrl.dashboard);
router.get('/technicians', ctrl.technicians);

module.exports = router;
