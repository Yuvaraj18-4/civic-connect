const express = require('express');

const authRoutes = require('./authRoutes');
const issueRoutes = require('./issueRoutes');
const forumRoutes = require('./forumRoutes');
const eventRoutes = require('./eventRoutes');
const adminRoutes = require('./adminRoutes');
const notificationRoutes = require('./notificationRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/issues', issueRoutes);
router.use('/forum', forumRoutes);
router.use('/events', eventRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;

