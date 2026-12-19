const issueService = require('../services/issueService');
const { sendErrorResponse } = require('../utils/httpError');

const createIssue = async (req, res) => {
    try {
        const issue = await issueService.createIssue({
            ...req.body,
            file: req.file,
            userId: req.user.id,
        });
        res.status(201).json(issue);
    } catch (error) {
        console.error('Create Issue Error:', error);
        sendErrorResponse(res, error, 400);
    }
};

const getAllIssues = async (req, res) => {
    try {
        const issues = await issueService.getAllIssues(req.query);
        res.json(issues);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const getIssueById = async (req, res) => {
    try {
        const issue = await issueService.getIssueById(req.params.id);
        res.json(issue);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const addIssueComment = async (req, res) => {
    try {
        const comment = await issueService.addIssueComment({
            issueId: req.params.id,
            content: req.body.content,
            userId: req.user.id,
        });
        res.status(201).json(comment);
    } catch (error) {
        sendErrorResponse(res, error, 400);
    }
};

module.exports = {
    createIssue,
    getAllIssues,
    getIssueById,
    addIssueComment,
};

