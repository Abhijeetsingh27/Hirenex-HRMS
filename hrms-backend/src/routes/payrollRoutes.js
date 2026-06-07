const router = require('express').Router();
const { getAll, getStats, processPayroll, markPaid, update, remove } = require('../controllers/payrollController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/stats', getStats);
router.get('/', getAll);
router.post('/process', authorize('management_admin'), processPayroll);
router.put('/:id/pay', authorize('management_admin'), markPaid);
router.put('/:id', authorize('management_admin'), update);
router.delete('/:id', authorize('management_admin'), remove);

module.exports = router;
