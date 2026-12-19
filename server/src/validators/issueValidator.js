const fs = require('fs');
const { ISSUE_CATEGORIES } = require('../utils/constants');

const cleanupUploadedFile = (file) => {
    if (file?.path) {
        fs.unlink(file.path, () => {});
    }
};

const validateCreateIssue = (req, res, next) => {
    const { title, category, description } = req.body || {};

    if (
        typeof title !== 'string' || !title.trim() ||
        typeof description !== 'string' || !description.trim() ||
        typeof category !== 'string' || !category.trim()
    ) {
        cleanupUploadedFile(req.file);
        return res.status(400).json({ error: 'Title, category, and description are required' });
    }

    if (!ISSUE_CATEGORIES.includes(category)) {
        cleanupUploadedFile(req.file);
        return res.status(400).json({ error: 'Invalid issue category' });
    }

    next();
};

const validateComment = (req, res, next) => {
    const { content } = req.body || {};
    if (typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({ error: 'Comment content cannot be empty' });
    }
    next();
};

module.exports = {
    validateCreateIssue,
    validateComment,
};
