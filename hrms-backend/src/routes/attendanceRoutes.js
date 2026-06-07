const router = require('express').Router();
const { getAll, getStats, checkIn, checkOut, bulkMark, update, remove } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/stats', getStats);
router.get('/', getAll);
router.post('/checkin', checkIn);
router.post('/checkout', checkOut);
router.post('/bulk', authorize('management_admin', 'hr_recruiter'), bulkMark);
router.put('/:id', authorize('management_admin', 'hr_recruiter'), update);
router.delete('/:id', authorize('management_admin'), remove);

module.exports = router;
