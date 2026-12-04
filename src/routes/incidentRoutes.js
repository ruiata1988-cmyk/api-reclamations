const router = require('express').Router();
const ctrl = require('../controllers/incidentController');
const comments = require('../controllers/commentController');
const attachments = require('../controllers/attachmentController');
const requireAuth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const upload = require('../middleware/upload');

router.use(requireAuth);

router.get('/categories', ctrl.categories);

router.post('/', ctrl.create);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);
router.put('/:id', ctrl.update);
router.delete('/:id', authorize('admin'), ctrl.remove);

// Interventions
router.patch('/:id/assign', authorize('admin', 'superviseur'), ctrl.assign);
router.patch('/:id/status', ctrl.changeStatus);
router.patch('/:id/priority', authorize('admin', 'superviseur'), ctrl.changePriority);
router.get('/:id/history', ctrl.history);

// Communication
router.get('/:id/comments', comments.list);
router.post('/:id/comments', comments.create);

// Pièces jointes
router.post('/:id/attachments', upload.array('fichiers', 5), attachments.upload);
router.get('/:id/attachments', attachments.list);

module.exports = router;
