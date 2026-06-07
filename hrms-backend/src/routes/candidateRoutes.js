const router = require('express').Router();
const { getAll, getOne, getResume, create, update, updateStage, remove, getPipeline, screenOne, screenBulk, releaseResults, releaseBulk } = require('../controllers/candidateController');
const { protect, authorize } = require('../middleware/auth');
const { uploadResumeDisk } = require('../middleware/uploadResume');

const handleUpload = (req, res, next) => {
  uploadResumeDisk(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
};

router.use(protect);
router.get('/pipeline', getPipeline);
router.post('/screen-bulk', authorize('management_admin', 'hr_recruiter'), screenBulk);
router.post('/release-bulk', authorize('management_admin', 'hr_recruiter'), releaseBulk);
router.get('/', getAll);
router.post('/', authorize('management_admin', 'hr_recruiter'), handleUpload, create);
router.get('/:id/resume', getResume);
router.get('/:id', getOne);
router.post('/:id/screen', authorize('management_admin', 'hr_recruiter'), handleUpload, screenOne);
router.put('/:id/release-results', authorize('management_admin', 'hr_recruiter'), releaseResults);
router.put('/:id/stage', authorize('management_admin', 'hr_recruiter'), updateStage);
router.put('/:id', authorize('management_admin', 'hr_recruiter'), update);
router.delete('/:id', authorize('management_admin', 'hr_recruiter'), remove);

module.exports = router;
