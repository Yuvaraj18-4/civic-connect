const { ISSUE_STATUSES } = require('../utils/constants');

const validateStatusUpdate = (req, res, next) => {
    const { status } = req.body || {};
    if (!ISSUE_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid issue status' });
    }
    next();
};

const validateDepartmentUpdate = (req, res, next) => {
    const { department } = req.body || {};
    if (typeof department !== 'string' || !department.trim()) {
        return res.status(400).json({ error: 'Department is required' });
    }
    next();
};

module.exports = {
    validateStatusUpdate,
    validateDepartmentUpdate,
};
