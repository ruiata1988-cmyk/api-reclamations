const router = require('express').Router();
const ctrl = require('../controllers/notificationController');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);
router.get('/', ctrl.list);
router.patch('/read-all', ctrl.markAllRead);
router.patch('/:id/read', ctrl.markRead);

module.exports = router;
