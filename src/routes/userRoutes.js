const router = require('express').Router();
const ctrl = require('../controllers/userController');
const requireAuth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(requireAuth);

// Profil de l'utilisateur connecté (tous les rôles)
router.get('/me', ctrl.me);
router.put('/me', ctrl.updateMe);
router.put('/me/password', ctrl.changePassword);

// Gestion des comptes
router.get('/', authorize('admin', 'superviseur'), ctrl.list);
router.get('/:id', authorize('admin', 'superviseur'), ctrl.getOne);
router.post('/', authorize('admin'), ctrl.create);
router.patch('/:id/role', authorize('admin'), ctrl.changeRole);
router.patch('/:id/status', authorize('admin'), ctrl.changeStatus);

module.exports = router;
