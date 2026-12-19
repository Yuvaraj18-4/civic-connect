const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');

const generateAuthToken = (user) => {
    return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
};

const verifyAuthToken = (token) => {
    return jwt.verify(token, JWT_SECRET);
};

const generateResetToken = () => {
    return crypto.randomBytes(24).toString('hex');
};

module.exports = {
    generateAuthToken,
    verifyAuthToken,
    generateResetToken,
};
