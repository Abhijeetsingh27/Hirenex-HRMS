const router = require('express').Router();
const { headcount, payroll, attendance, performance, attrition, recruitment, getSummary } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { requireFeature } = require('../middleware/permissions');

router.use(protect);
router.get('/summary', requireFeature('reports', 'read'), getSummary);
router.get('/headcount', requireFeature('reports', 'read'), headcount);
router.get('/payroll', requireFeature('reports', 'read'), payroll);
router.get('/attendance', requireFeature('reports', 'read'), attendance);
router.get('/performance', requireFeature('reports', 'read'), performance);
router.get('/attrition', requireFeature('reports', 'read'), attrition);
router.get('/recruitment', requireFeature('reports', 'read'), recruitment);

module.exports = router;
