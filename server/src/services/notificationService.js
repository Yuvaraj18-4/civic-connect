const { Notification } = require('../models');
const { createHttpError } = require('../utils/httpError');

const getUserNotifications = async (userId) => {
    const notifications = await Notification.findAll({
        where: { user_id: userId },
        order: [['createdAt', 'DESC']],
    });
    const unreadCount = await Notification.count({
        where: { user_id: userId, read: false },
    });
    return { notifications, unreadCount };
};

const markAllAsRead = async (userId) => {
    await Notification.update(
        { read: true },
        { where: { user_id: userId, read: false } }
    );
    return { message: 'All notifications marked as read' };
};

const markNotificationAsRead = async (notificationId, userId) => {
    const notification = await Notification.findOne({
        where: { id: notificationId, user_id: userId },
    });
    if (!notification) {
        throw createHttpError(404, 'Notification not found');
    }

    notification.read = true;
    await notification.save();
    return notification;
};

module.exports = {
    getUserNotifications,
    markAllAsRead,
    markNotificationAsRead,
};
