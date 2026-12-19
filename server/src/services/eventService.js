const { Event, EventInterest } = require('../models');
const { createHttpError } = require('../utils/httpError');

const getAllEvents = async ({ limit }, userId = null) => {
    const options = {
        order: [['date', 'ASC']],
    };

    if (limit) {
        const parsedLimit = parseInt(limit, 10);
        if (!isNaN(parsedLimit) && parsedLimit > 0) {
            options.limit = parsedLimit;
        }
    }

    const events = await Event.findAll(options);

    if (!userId || events.length === 0) {
        return events;
    }

    const userInterests = await EventInterest.findAll({
        where: { user_id: userId },
        attributes: ['event_id'],
    });
    const interestedIds = new Set(userInterests.map((i) => i.event_id));

    return events.map((ev) => ({
        ...ev.toJSON(),
        userInterested: interestedIds.has(ev.id),
    }));
};

const createEvent = async ({ title, description, date, venue }) => {
    return Event.create({
        title: title.trim(),
        description: description.trim(),
        date,
        venue: venue ? venue.trim() : null,
    });
};

const markEventInterested = async (eventId, userId) => {
    const event = await Event.findByPk(eventId);
    if (!event) {
        throw createHttpError(404, 'Event not found');
    }

    const existingInterest = await EventInterest.findOne({
        where: { event_id: event.id, user_id: userId },
    });

    if (existingInterest) {
        await existingInterest.destroy();
        event.interested_count = Math.max(0, (event.interested_count || 0) - 1);
        await event.save();
        return {
            message: 'RSVP removed',
            interested_count: event.interested_count,
            interested: false,
        };
    }

    await EventInterest.create({ event_id: event.id, user_id: userId });
    event.interested_count = (event.interested_count || 0) + 1;
    await event.save();

    return {
        message: 'Marked as interested',
        interested_count: event.interested_count,
        interested: true,
    };
};

module.exports = {
    getAllEvents,
    createEvent,
    markEventInterested,
};
