const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegister = (req, res, next) => {
    const { name, email, password } = req.body || {};
    if (
        typeof name !== 'string' || !name.trim() ||
        typeof email !== 'string' || !email.trim() ||
        typeof password !== 'string' || !password
    ) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    next();
};

const validateLogin = (req, res, next) => {
    const { email, password } = req.body || {};
    if (
        typeof email !== 'string' || !email.trim() ||
        typeof password !== 'string' || !password
    ) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    next();
};

const validateUpdateProfile = (req, res, next) => {
    const { name } = req.body || {};
    if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
        return res.status(400).json({ error: 'Name cannot be empty' });
    }
    next();
};

const validateForgotPassword = (req, res, next) => {
    const { email } = req.body || {};
    if (typeof email !== 'string' || !email.trim()) {
        return res.status(400).json({ error: 'Email is required' });
    }
    next();
};

const validateResetPassword = (req, res, next) => {
    const { token, newPassword } = req.body || {};
    if (
        typeof token !== 'string' || !token.trim() ||
        typeof newPassword !== 'string' || !newPassword
    ) {
        return res.status(400).json({ error: 'Token and new password are required' });
    }

    if (newPassword.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    next();
};

module.exports = {
    validateRegister,
    validateLogin,
    validateUpdateProfile,
    validateForgotPassword,
    validateResetPassword,
};
