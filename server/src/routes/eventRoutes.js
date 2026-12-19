const express = require('express');
const eventController = require('../controllers/eventController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/authorize');
const { ROLES } = require('../utils/constants');
const { validateCreateEvent } = require('../validators/eventValidator');

const router = express.Router();

router.get('/', authMiddleware.optionalAuth, eventController.getAllEvents);
router.post('/', authMiddleware, requireRole(ROLES.ADMIN, 'Admin only'), validateCreateEvent, eventController.createEvent);
router.post('/:id/interested', authMiddleware, eventController.markEventInterested);

module.exports = router;
