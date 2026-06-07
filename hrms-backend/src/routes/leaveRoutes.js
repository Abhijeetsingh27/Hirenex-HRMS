const router = require('express').Router();

const {

  getAll, getMine, apply, managerApprove, hrApprove, approve, reject, update, remove,

} = require('../controllers/leaveController');

const { protect, authorize } = require('../middleware/auth');

const { requireFeature } = require('../middleware/permissions');



router.use(protect);

router.get('/me', getMine);

router.get('/', requireFeature('leaves', 'read'), getAll);

router.post('/', requireFeature('leaves', 'write'), apply);

router.put('/:id', update);

router.put('/:id/manager-approve', authorize('management_admin', 'senior_manager'), requireFeature('leaves', 'write'), managerApprove);

router.put('/:id/hr-approve', authorize('management_admin', 'hr_recruiter'), requireFeature('leaves', 'write'), hrApprove);

router.put('/:id/approve', authorize('management_admin', 'senior_manager'), requireFeature('leaves', 'write'), approve);

router.put('/:id/reject', authorize('management_admin', 'senior_manager', 'hr_recruiter'), requireFeature('leaves', 'write'), reject);

router.delete('/:id', remove);



module.exports = router;


