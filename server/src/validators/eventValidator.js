const validateCreateEvent = (req, res, next) => {
    const { title, description, date } = req.body || {};
    if (
        typeof title !== 'string' || !title.trim() ||
        typeof description !== 'string' || !description.trim() ||
        !date
    ) {
        return res.status(400).json({ error: 'Title, description, and date are required' });
    }

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ error: 'Please provide a valid event date' });
    }

    next();
};

module.exports = {
    validateCreateEvent,
};
