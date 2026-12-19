const forumService = require('../services/forumService');
const { sendErrorResponse } = require('../utils/httpError');

const getAllTopics = async (req, res) => {
    try {
        const topics = await forumService.getAllTopics(req.user?.id || null);
        res.json(topics);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const createTopic = async (req, res) => {
    try {
        const topic = await forumService.createTopic({
            ...req.body,
            userId: req.user.id,
        });
        res.status(201).json(topic);
    } catch (error) {
        sendErrorResponse(res, error, 400);
    }
};

const getTopicById = async (req, res) => {
    try {
        const topic = await forumService.getTopicById(req.params.id, req.user?.id || null);
        res.json(topic);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const upvoteTopic = async (req, res) => {
    try {
        const result = await forumService.upvoteTopic(req.params.id, req.user.id);
        res.json(result);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const addTopicComment = async (req, res) => {
    try {
        const comment = await forumService.addTopicComment({
            topicId: req.params.id,
            content: req.body.content,
            userId: req.user.id,
        });
        res.status(201).json(comment);
    } catch (error) {
        sendErrorResponse(res, error, 400);
    }
};

module.exports = {
    getAllTopics,
    createTopic,
    getTopicById,
    upvoteTopic,
    addTopicComment,
};
