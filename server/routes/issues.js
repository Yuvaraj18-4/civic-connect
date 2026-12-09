const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Issue = require('../models/Issue');
const User = require('../models/User');
const Comment = require('../models/Comment');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Image Upload Config - ensure directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// Create Issue
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
    try {
        const { title, category, description, location } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({ error: 'Title, category, and description are required' });
        }

        const image = req.file ? `/uploads/${req.file.filename}` : null;

        // Automatic Department Assignment
        const departmentMapping = {
            'Road': 'Transportation',
            'Roads & Infrastructure': 'Transportation',
            'Water': 'Public Works',
            'Electricity': 'Public Works',
            'Garbage': 'Sanitation',
            'Public Safety': 'Police',
            'Other': 'Other'
        };
        const department = departmentMapping[category] || 'Other';

        const issue = await Issue.create({
            title: title.trim(),
            category,
            description: description.trim(),
            image,
            location: location ? location.trim() : null,
            department,
            created_by: req.user.id
        });

        const createdIssue = await Issue.findByPk(issue.id, {
            include: { model: User, as: 'creator', attributes: ['id', 'name'] }
        });

        res.status(201).json(createdIssue || issue);
    } catch (error) {
        console.error('Create Issue Error:', error);
        res.status(400).json({ error: error.message });
    }
});

// Get All Issues
router.get('/', async (req, res) => {
    try {
        const { category, status, limit, created_by } = req.query;
        const where = {};
        if (category) where.category = category;
        if (status) where.status = status;
        if (created_by) where.created_by = created_by;

        const options = {
            where,
            include: { model: User, as: 'creator', attributes: ['id', 'name'] },
            order: [['createdAt', 'DESC']]
        };

        if (limit) {
            const parsedLimit = parseInt(limit, 10);
            if (!isNaN(parsedLimit) && parsedLimit > 0) {
                options.limit = parsedLimit;
            }
        }

        const issues = await Issue.findAll(options);
        res.json(issues);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Issue Details with Comments
router.get('/:id', async (req, res) => {
    try {
        const issue = await Issue.findByPk(req.params.id, {
            include: [
                { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
                {
                    model: Comment,
                    include: { model: User, as: 'author', attributes: ['id', 'name', 'role'] }
                }
            ],
            order: [[Comment, 'createdAt', 'ASC']]
        });
        if (!issue) return res.status(404).json({ error: 'Issue not found' });
        res.json(issue);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add Comment to Issue
router.post('/:id/comments', authMiddleware, async (req, res) => {
    try {
        const { content } = req.body;
        if (!content || !content.trim()) {
            return res.status(400).json({ error: 'Comment content cannot be empty' });
        }

        const issue = await Issue.findByPk(req.params.id);
        if (!issue) return res.status(404).json({ error: 'Issue not found' });

        const comment = await Comment.create({
            content: content.trim(),
            issue_id: req.params.id,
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
