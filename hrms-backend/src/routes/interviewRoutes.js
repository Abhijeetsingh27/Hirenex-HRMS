const router = require('express').Router();
const { getAll, getOne, schedule, update, remove, aiEvaluate } = require('../controllers/interviewController');
const { protect, authorize } = require('../middleware/auth');
const { requireFeature } = require('../middleware/permissions');

router.use(protect);
router.get('/', requireFeature('recruitment', 'read'), getAll);
router.get('/:id', requireFeature('recruitment', 'read'), getOne);
router.post('/schedule', authorize('management_admin', 'hr_recruiter'), requireFeature('recruitment', 'write'), schedule);
router.put('/:id', authorize('management_admin', 'hr_recruiter'), requireFeature('recruitment', 'write'), update);
router.delete('/:id', authorize('management_admin', 'hr_recruiter'), requireFeature('recruitment', 'write'), remove);
router.post('/:id/ai-evaluate', authorize('management_admin', 'hr_recruiter'), requireFeature('recruitment', 'write'), aiEvaluate);

module.exports = router;
