const router = require('express').Router();
const { getMyApplications, listRegisteredForHr } = require('../controllers/applicantController');
const { protect, authorize } = require('../middleware/auth');
const { requireFeature } = require('../middleware/permissions');

router.get('/registry', protect, authorize('management_admin', 'hr_recruiter'), requireFeature('applicants', 'read'), listRegisteredForHr);

router.use(protect, authorize('applicant'));
router.get('/applications', getMyApplications);

module.exports = router;
