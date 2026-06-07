const router = require('express').Router();
const { getAll, getStats, getOne, create, update, remove } = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/stats', getStats);
router.get('/',      getAll);
router.get('/:id',   getOne);
router.post('/',     authorize('management_admin','hr_recruiter'), create);
router.put('/:id',   authorize('management_admin','hr_recruiter'), update);
router.delete('/:id',authorize('management_admin'), remove);

module.exports = router;
