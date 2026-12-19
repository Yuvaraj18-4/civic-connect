const validateCreateTopic = (req, res, next) => {
    const { title, description, content } = req.body || {};
    const topicDesc = description !== undefined ? description : content;
    if (
        typeof title !== 'string' || !title.trim() ||
        typeof topicDesc !== 'string' || !topicDesc.trim()
    ) {
        return res.status(400).json({ error: 'Title and description are required' });
    }
    next();
};

const validateTopicComment = (req, res, next) => {
    const { content } = req.body || {};
    if (typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({ error: 'Comment content cannot be empty' });
    }
    next();
};

module.exports = {
    validateCreateTopic,
    validateTopicComment,
};
