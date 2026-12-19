const sequelize = require('../config/database');
const { Issue, User, Notification } = require('../models');
const { createHttpError } = require('../utils/httpError');

const updateIssueStatus = async (issueId, status) => {
    const issue = await Issue.findByPk(issueId, {
        include: { model: User, as: 'creator', attributes: ['id', 'name'] },
    });
    if (!issue) {
        throw createHttpError(404, 'Issue not found');
    }

    issue.status = status;
    await issue.save();

    if (issue.created_by) {
        await Notification.create({
            message: `Your issue "${issue.title}" status has been updated to ${status}`,
            type: 'StatusUpdate',
            user_id: issue.created_by,
        });
    }

    return issue;
};

const updateIssueDepartment = async (issueId, department) => {
    const issue = await Issue.findByPk(issueId, {
        include: { model: User, as: 'creator', attributes: ['id', 'name'] },
    });
    if (!issue) {
        throw createHttpError(404, 'Issue not found');
    }

    issue.department = department.trim();
    await issue.save();

    return issue;
};

const getAnalytics = async () => {
    const totalIssues = await Issue.count();
    const totalCitizens = await User.count({ where: { role: 'Citizen' } });
    const resolvedIssues = await Issue.count({ where: { status: 'Resolved' } });
    const pendingIssues = await Issue.count({
        where: {
            status: ['New', 'In Progress'],
        },
    });

    const issuesByStatus = await Issue.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('status')), 'count']],
        group: ['status'],
    });
    const issuesByCategory = await Issue.findAll({
        attributes: ['category', [sequelize.fn('COUNT', sequelize.col('category')), 'count']],
        group: ['category'],
    });

    return {
        totalIssues,
        totalCitizens,
        resolvedIssues,
        pendingIssues,
        resolutionRate: totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0,
        issuesByStatus,
        issuesByCategory,
    };
};

module.exports = {
    updateIssueStatus,
    updateIssueDepartment,
    getAnalytics,
};
