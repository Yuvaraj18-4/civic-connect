const { Issue, User, Comment } = require('../models');
const { DEPARTMENT_MAPPING } = require('../utils/constants');
const { createHttpError } = require('../utils/httpError');

const createIssue = async ({ title, category, description, location, file, userId }) => {
    const image = file ? `/uploads/${file.filename}` : null;
    const department = DEPARTMENT_MAPPING[category] || 'Other';

    const issue = await Issue.create({
        title: title.trim(),
        category,
        description: description.trim(),
        image,
        location: location ? location.trim() : null,
        department,
        created_by: userId,
    });

    const createdIssue = await Issue.findByPk(issue.id, {
        include: { model: User, as: 'creator', attributes: ['id', 'name'] },
    });

    return createdIssue || issue;
};

const getAllIssues = async ({ category, status, limit, created_by }) => {
    const where = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (created_by) where.created_by = created_by;

    const options = {
        where,
        include: { model: User, as: 'creator', attributes: ['id', 'name'] },
        order: [['createdAt', 'DESC']],
    };

    if (limit) {
        const parsedLimit = parseInt(limit, 10);
        if (!isNaN(parsedLimit) && parsedLimit > 0) {
            options.limit = parsedLimit;
        }
    }

    return Issue.findAll(options);
};

const getIssueById = async (issueId) => {
    const issue = await Issue.findByPk(issueId, {
        include: [
            { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
            {
                model: Comment,
                include: { model: User, as: 'author', attributes: ['id', 'name', 'role'] },
            },
        ],
        order: [[Comment, 'createdAt', 'ASC']],
    });

    if (!issue) {
        throw createHttpError(404, 'Issue not found');
    }

    return issue;
};

const addIssueComment = async ({ issueId, content, userId }) => {
    const issue = await Issue.findByPk(issueId);
    if (!issue) {
        throw createHttpError(404, 'Issue not found');
    }

    const comment = await Comment.create({
        content: content.trim(),
        issue_id: issueId,
        created_by: userId,
    });

    const createdComment = await Comment.findByPk(comment.id, {
        include: { model: User, as: 'author', attributes: ['id', 'name', 'role'] },
    });

    return createdComment || comment;
};

module.exports = {
    createIssue,
    getAllIssues,
    getIssueById,
    addIssueComment,
};
