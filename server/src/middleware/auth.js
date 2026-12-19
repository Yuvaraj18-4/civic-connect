const { verifyAuthToken } = require('../utils/tokenUtils');

const extractBearerToken = (req) => {
    const authHeader = req.header('Authorization') || '';
    return authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
};

const authMiddleware = (req, res, next) => {
    const token = extractBearerToken(req);

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = verifyAuthToken(token);
        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ error: 'Access denied. Invalid or expired token.' });
    }
};

const optionalAuth = (req, res, next) => {
    const token = extractBearerToken(req);
    if (!token) {
        return next();
    }
    try {
        req.user = verifyAuthToken(token);
    } catch {
        req.user = null;
    }
    next();
};

authMiddleware.optionalAuth = optionalAuth;

module.exports = authMiddleware;
