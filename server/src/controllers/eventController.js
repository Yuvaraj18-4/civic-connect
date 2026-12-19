const eventService = require('../services/eventService');
const { sendErrorResponse } = require('../utils/httpError');

const getAllEvents = async (req, res) => {
    try {
        const events = await eventService.getAllEvents(req.query, req.user?.id || null);
        res.json(events);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const createEvent = async (req, res) => {
    try {
        const event = await eventService.createEvent(req.body);
        res.status(201).json(event);
    } catch (error) {
        sendErrorResponse(res, error, 400);
    }
};

const markEventInterested = async (req, res) => {
    try {
        const result = await eventService.markEventInterested(req.params.id, req.user.id);
        res.json(result);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

module.exports = {
    getAllEvents,
    createEvent,
    markEventInterested,
};
