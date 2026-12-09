const express = require('express');
const Event = require('../models/Event');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get All Events
router.get('/', async (req, res) => {
    try {
        const { limit } = req.query;
        const options = {
            order: [['date', 'ASC']]
        };

        if (limit) {
            const parsedLimit = parseInt(limit, 10);
            if (!isNaN(parsedLimit) && parsedLimit > 0) {
                options.limit = parsedLimit;
            }
        }

        const events = await Event.findAll(options);
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create Event (Admin only)
router.post('/', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Admin only' });
        const { title, description, date, venue } = req.body;

        if (!title || !description || !date) {
            return res.status(400).json({ error: 'Title, description, and date are required' });
        }

        const event = await Event.create({
            title: title.trim(),
            description: description.trim(),
            date,
            venue: venue ? venue.trim() : null
        });
        res.status(201).json(event);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Mark Interested in Event (RSVP)
router.post('/:id/interested', authMiddleware, async (req, res) => {
    try {
        const event = await Event.findByPk(req.params.id);
        if (!event) return res.status(404).json({ error: 'Event not found' });

        event.interested_count = (event.interested_count || 0) + 1;
        await event.save();

        res.json({ message: 'Marked as interested', interested_count: event.interested_count });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
