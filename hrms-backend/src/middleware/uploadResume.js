const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = path.join(__dirname, '../../uploads/resumes');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const diskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    cb(null, `${Date.now()}-${safe}`);
  },
});

const memoryStorage = multer.memoryStorage();

const pdfFilter = (_req, file, cb) => {
  if (file.mimetype === 'application/pdf') cb(null, true);
  else cb(new Error('Only PDF resumes are allowed (max 5MB)'), false);
};

/** Save PDF to disk — used when creating/updating candidates */
const uploadResumeDisk = multer({
  storage: diskStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: pdfFilter,
}).single('resume');

/** Keep PDF in memory — used for one-off screening without persisting */
const uploadResumeMemory = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: pdfFilter,
}).single('resume');

module.exports = { uploadResumeDisk, uploadResumeMemory, UPLOAD_DIR };
