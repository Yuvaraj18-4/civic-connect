const express = require('express');
const forumController = require('../controllers/forumController');
const authMiddleware = require('../middleware/auth');
const { validateCreateTopic, validateTopicComment } = require('../validators/forumValidator');

const router = express.Router();

router.get('/topics', authMiddleware.optionalAuth, forumController.getAllTopics);
router.post('/topics', authMiddleware, validateCreateTopic, forumController.createTopic);
router.get('/topics/:id', authMiddleware.optionalAuth, forumController.getTopicById);
router.post('/topics/:id/upvote', authMiddleware, forumController.upvoteTopic);
router.post('/topics/:id/comments', authMiddleware, validateTopicComment, forumController.addTopicComment);

module.exports = router;
