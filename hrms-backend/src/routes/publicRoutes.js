const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { listJobs, getJob, applyToJob, checkApplicationStatus } = require('../controllers/publicController');
const { optionalAuth } = require('../middleware/optionalAuth');

const UPLOAD_DIR = path.join(__dirname, '../../uploads/resumes');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_r, _f, cb) => cb(null, UPLOAD_DIR),
    filename: (_r, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80)}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_r, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF resumes allowed'), false);
  },
});

router.get('/jobs', listJobs);
router.get('/jobs/:slug', getJob);
router.post('/jobs/:slug/apply', optionalAuth, upload.single('resume'), applyToJob);
router.get('/applications/status', checkApplicationStatus);

module.exports = router;
