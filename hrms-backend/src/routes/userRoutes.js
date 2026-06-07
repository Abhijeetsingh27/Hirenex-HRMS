const router = require('express').Router();
const {
  getAll, getOne, update, remove, revokeSession, resetPassword, resetAllPasswords,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { requireFeature } = require('../middleware/permissions');

router.use(protect, authorize('management_admin'));

router.get('/', requireFeature('users', 'read'), getAll);
router.post('/reset-all-passwords', requireFeature('users', 'admin'), resetAllPasswords);
router.get('/:id', requireFeature('users', 'read'), getOne);
router.put('/:id', requireFeature('users', 'write'), update);
router.delete('/:id', requireFeature('users', 'admin'), remove);
router.post('/:id/revoke-session', requireFeature('sessions', 'admin'), revokeSession);
router.post('/:id/reset-password', requireFeature('users', 'admin'), resetPassword);

module.exports = router;
