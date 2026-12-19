const authService = require('../services/authService');
const { sendErrorResponse } = require('../utils/httpError');

const register = async (req, res) => {
    try {
        const result = await authService.registerUser(req.body);
        res.status(201).json(result);
    } catch (error) {
        console.error('Registration Error:', error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        sendErrorResponse(res, error, 400);
    }
};

const login = async (req, res) => {
    try {
        const result = await authService.loginUser(req.body);
        res.json(result);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const getMe = async (req, res) => {
    try {
        const user = await authService.getCurrentUser(req.user.id);
        res.json(user);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const updateProfile = async (req, res) => {
    try {
        const result = await authService.updateUserProfile(req.user.id, req.body);
        res.json(result);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const forgotPassword = async (req, res) => {
    try {
        const result = await authService.createPasswordResetToken(req.body.email);
        res.json(result);
    } catch (error) {
        console.error('Forgot Password Error:', error);
        sendErrorResponse(res, error, 500);
    }
};

const resetPassword = async (req, res) => {
    try {
        const result = await authService.resetPasswordWithToken(req.body);
        res.json(result);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

module.exports = {
    register,
    login,
    getMe,
    updateProfile,
    forgotPassword,
    resetPassword,
};

