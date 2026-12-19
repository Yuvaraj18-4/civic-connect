const express = require('express');
const issueController = require('../controllers/issueController');
const authMiddleware = require('../middleware/auth');
const { upload } = require('../config/upload');
const { validateCreateIssue, validateComment } = require('../validators/issueValidator');

const router = express.Router();

router.post('/', authMiddleware, upload.single('image'), validateCreateIssue, issueController.createIssue);
router.get('/', issueController.getAllIssues);
router.get('/:id', issueController.getIssueById);
router.post('/:id/comments', authMiddleware, validateComment, issueController.addIssueComment);

module.exports = router;

