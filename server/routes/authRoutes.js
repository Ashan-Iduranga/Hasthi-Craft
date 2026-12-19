const express = require('express');
const { register, login, me } = require('../controllers/authController');
const { forgotPassword, resetPassword } = require('../controllers/passwordResetController');
const { protect } = require('../middleware/auth');
const { loginLimit, registerLimit, forgotLimit, resetLimit } = require('../middleware/rateLimits');

const router = express.Router();

router.post('/register', registerLimit, register);
router.post('/login', loginLimit, login);
router.get('/me', protect, me);
router.post('/forgot-password', forgotLimit, forgotPassword);
router.post('/reset-password', resetLimit, resetPassword);

module.exports = router;
