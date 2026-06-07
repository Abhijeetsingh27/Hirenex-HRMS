const router = require('express').Router();
const { DEPARTMENTS, DESIGNATIONS_BY_DEPT, LOCATIONS, getDesignations } = require('../config/company');
const { protect } = require('../middleware/auth');

router.get('/structure', protect, (_req, res) => {
  res.json({
    success: true,
    data: { departments: DEPARTMENTS, designationsByDept: DESIGNATIONS_BY_DEPT, locations: LOCATIONS },
  });
});

router.get('/designations/:department', protect, (req, res) => {
  res.json({ success: true, data: getDesignations(req.params.department) });
});

module.exports = router;
