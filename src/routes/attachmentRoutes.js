const router = require('express').Router();
const ctrl = require('../controllers/attachmentController');
const requireAuth = require('../middleware/auth');

router.get('/:id/download', requireAuth, ctrl.download);

module.exports = router;
