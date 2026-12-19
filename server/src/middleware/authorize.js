const { ROLES } = require('../utils/constants');

const requireRole = (role, errorMessage = 'Access denied.') => (req, res, next) => {
    if (!req.user || req.user.role !== role) {
        return res.status(403).json({ error: errorMessage });
    }
    next();
};

const requireAdmin = requireRole(ROLES.ADMIN, 'Access denied. Admins only.');

module.exports = {
    requireRole,
    requireAdmin,
};

