const router = require('express').Router();
const multer = require('multer');
const { screenCandidatePdf, screenText, bulkScreen, generateInterviewQuestions, generateAndSaveQuestions, aiShortlist, getAiStatus } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'), false);
  },
});

const handleUpload = (req, res, next) => {
  upload.single('resume')(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
};

router.use(protect);
router.get('/status', getAiStatus);
router.post('/screen', authorize('management_admin', 'hr_recruiter'), handleUpload, screenCandidatePdf);
router.post('/screen-text', authorize('management_admin', 'hr_recruiter'), screenText);
router.post('/bulk-screen/:jobId', authorize('management_admin', 'hr_recruiter'), bulkScreen);
router.post('/shortlist/:jobId', authorize('management_admin', 'hr_recruiter'), aiShortlist);
router.post('/generate-questions', authorize('management_admin', 'hr_recruiter'), generateInterviewQuestions);
router.post('/generate-questions/:candidateId', authorize('management_admin', 'hr_recruiter'), generateAndSaveQuestions);

module.exports = router;
