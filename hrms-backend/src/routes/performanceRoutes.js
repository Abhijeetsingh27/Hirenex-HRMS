const router = require('express').Router();
const { getAll, getStats, create, getByEmployee, update, remove } = require('../controllers/performanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/stats', getStats);
router.get('/employee/:employeeId', getByEmployee);
router.get('/', getAll);
router.post('/', authorize('management_admin', 'senior_manager'), create);
router.put('/:id', authorize('management_admin', 'senior_manager'), update);
router.delete('/:id', authorize('management_admin'), remove);

module.exports = router;
