const express = require('express');
const Topic = require('../models/Topic');
const Comment = require('../models/Comment');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get All Topics
router.get('/topics', async (req, res) => {
    try {
        const topics = await Topic.findAll({
            include: [
                { model: User, as: 'author', attributes: ['id', 'name'] },
                { model: Comment, attributes: ['id'] }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(topics);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create Topic
router.post('/topics', authMiddleware, async (req, res) => {
    try {
        const { title, description, content } = req.body;
        const topicDesc = description || content;
        if (!title || !topicDesc || !title.trim() || !topicDesc.trim()) {
            return res.status(400).json({ error: 'Title and description are required' });
        }

        const topic = await Topic.create({
            title: title.trim(),
            description: topicDesc.trim(),
            created_by: req.user.id
        });

        const createdTopic = await Topic.findByPk(topic.id, {
            include: { model: User, as: 'author', attributes: ['id', 'name'] }
        });

        res.status(201).json(createdTopic || topic);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get Topic Details with Comments
router.get('/topics/:id', async (req, res) => {
    try {
        const topic = await Topic.findByPk(req.params.id, {
            include: [
                { model: User, as: 'author', attributes: ['id', 'name'] },
                {
                    model: Comment,
                    include: { model: User, as: 'author', attributes: ['id', 'name', 'role'] }
                }
            ],
            order: [[Comment, 'createdAt', 'ASC']]
        });
        if (!topic) return res.status(404).json({ error: 'Topic not found' });
        res.json(topic);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Upvote Topic
router.post('/topics/:id/upvote', authMiddleware, async (req, res) => {
    try {
        const topic = await Topic.findByPk(req.params.id);
        if (!topic) return res.status(404).json({ error: 'Topic not found' });

        topic.upvotes = (topic.upvotes || 0) + 1;
        await topic.save();

        res.json({ message: 'Topic upvoted', upvotes: topic.upvotes });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add Comment to Topic
router.post('/topics/:id/comments', authMiddleware, async (req, res) => {
    try {
        const { content } = req.body;
        if (!content || !content.trim()) {
            return res.status(400).json({ error: 'Comment content cannot be empty' });
        }

        const topic = await Topic.findByPk(req.params.id);
        if (!topic) return res.status(404).json({ error: 'Topic not found' });

        const comment = await Comment.create({
            content: content.trim(),
            topic_id: req.params.id,
            created_by: req.user.id
        });

        const createdComment = await Comment.findByPk(comment.id, {
            include: { model: User, as: 'author', attributes: ['id', 'name', 'role'] }
        });

        res.status(201).json(createdComment || comment);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
