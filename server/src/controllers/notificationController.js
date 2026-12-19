const notificationService = require('../services/notificationService');
const { sendErrorResponse } = require('../utils/httpError');

const getNotifications = async (req, res) => {
    try {
        const result = await notificationService.getUserNotifications(req.user.id);
        res.json(result);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const markAllAsRead = async (req, res) => {
    try {
        const result = await notificationService.markAllAsRead(req.user.id);
        res.json(result);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const markAsRead = async (req, res) => {
    try {
        const notification = await notificationService.markNotificationAsRead(req.params.id, req.user.id);
        res.json(notification);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

module.exports = {
    getNotifications,
    markAllAsRead,
    markAsRead,
};

