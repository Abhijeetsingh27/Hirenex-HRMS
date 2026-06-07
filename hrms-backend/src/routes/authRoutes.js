const express = require('express');
const router = express.Router();
const { register, login, refreshToken, logout, getMe, changePassword, updateProfile, applicantRegister } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const { requireFeature } = require('../middleware/permissions');

router.post('/register', protect, authorize('management_admin'), requireFeature('users', 'admin'), register);
router.post('/applicant-register', applicantRegister);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);
router.put('/profile', protect, updateProfile);

module.exports = router;
