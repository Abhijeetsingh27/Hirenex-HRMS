const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security headers (allow resume PDFs to embed in frontend viewer)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}));

// CORS
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim())
  .concat(['http://localhost:5174', 'http://localhost:5175']);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

// Rate limiting (relaxed in development — HMR/refetch can exceed 100 quickly)
const isDev = process.env.NODE_ENV !== 'production';
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 2000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/api/health',
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api/', limiter);

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logger (dev only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Resume PDFs (stored on disk after upload)
app.use('/uploads/resumes', express.static(path.join(__dirname, '../uploads/resumes')));

// Routes
app.use('/api/public',      require('./routes/publicRoutes'));
app.use('/api/applicant',   require('./routes/applicantRoutes'));
app.use('/api/auth',        require('./routes/authRoutes'));
app.use('/api/users',       require('./routes/userRoutes'));
app.use('/api/roles',       require('./routes/roleRoutes'));
app.use('/api/employees',   require('./routes/employeeRoutes'));
app.use('/api/attendance',  require('./routes/attendanceRoutes'));
app.use('/api/payroll',     require('./routes/payrollRoutes'));
app.use('/api/performance', require('./routes/performanceRoutes'));
app.use('/api/jobs',        require('./routes/jobRoutes'));
app.use('/api/candidates',  require('./routes/candidateRoutes'));
app.use('/api/leaves',      require('./routes/leaveRoutes'));
app.use('/api/dashboard',   require('./routes/dashboardRoutes'));
app.use('/api/reports',     require('./routes/reportRoutes'));
app.use('/api/company',     require('./routes/companyRoutes'));
app.use('/api/ai',          require('./routes/aiRoutes'));
app.use('/api/interviews',  require('./routes/interviewRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Hirenex API is running', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use(errorHandler);

module.exports = app;
