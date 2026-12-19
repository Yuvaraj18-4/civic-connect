const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const {
    validateRegister,
    validateLogin,
    validateUpdateProfile,
    validateForgotPassword,
    validateResetPassword,
} = require('../validators/authValidator');

const router = express.Router();

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.get('/me', authMiddleware, authController.getMe);
router.put('/profile', authMiddleware, validateUpdateProfile, authController.updateProfile);
router.post('/forgot-password', validateForgotPassword, authController.forgotPassword);
router.post('/reset-password', validateResetPassword, authController.resetPassword);

module.exports = router;

