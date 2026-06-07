const router = require('express').Router();
const { getFeatures, getAll, getOne, create, update, remove } = require('../controllers/roleController');
const { protect, authorize } = require('../middleware/auth');
const { requireFeature } = require('../middleware/permissions');

router.use(protect);
router.get('/features', requireFeature('roles', 'read'), getFeatures);
router.get('/', requireFeature('roles', 'read'), getAll);
router.get('/:roleKey', requireFeature('roles', 'read'), getOne);
router.post('/', authorize('management_admin'), requireFeature('roles', 'admin'), create);
router.put('/:roleKey', authorize('management_admin'), requireFeature('roles', 'admin'), update);
router.delete('/:roleKey', authorize('management_admin'), requireFeature('roles', 'admin'), remove);

module.exports = router;
