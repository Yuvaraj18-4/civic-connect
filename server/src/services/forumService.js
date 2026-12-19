const { Topic, Comment, User, TopicUpvote } = require('../models');
const { createHttpError } = require('../utils/httpError');

const getAllTopics = async (userId = null) => {
    const topics = await Topic.findAll({
        include: [
            { model: User, as: 'author', attributes: ['id', 'name'] },
            { model: Comment, attributes: ['id'] },
        ],
        order: [['createdAt', 'DESC']],
    });

    if (!userId || topics.length === 0) {
        return topics;
    }

    const userVotes = await TopicUpvote.findAll({
        where: { user_id: userId },
        attributes: ['topic_id'],
    });
    const upvotedIds = new Set(userVotes.map((v) => v.topic_id));

    return topics.map((t) => ({
        ...t.toJSON(),
        userUpvoted: upvotedIds.has(t.id),
    }));
};

const createTopic = async ({ title, description, content, userId }) => {
    const topicDesc = description || content;

    const topic = await Topic.create({
        title: title.trim(),
        description: topicDesc.trim(),
        created_by: userId,
    });

    const createdTopic = await Topic.findByPk(topic.id, {
        include: { model: User, as: 'author', attributes: ['id', 'name'] },
    });

    return createdTopic || topic;
};

const getTopicById = async (topicId, userId = null) => {
    const topic = await Topic.findByPk(topicId, {
        include: [
            { model: User, as: 'author', attributes: ['id', 'name'] },
            {
                model: Comment,
                include: { model: User, as: 'author', attributes: ['id', 'name', 'role'] },
            },
        ],
        order: [[Comment, 'createdAt', 'ASC']],
    });

    if (!topic) {
        throw createHttpError(404, 'Topic not found');
    }

    if (!userId) {
        return topic;
    }

    const existingVote = await TopicUpvote.findOne({
        where: { topic_id: topic.id, user_id: userId },
    });

    return {
        ...topic.toJSON(),
        userUpvoted: Boolean(existingVote),
    };
};

const upvoteTopic = async (topicId, userId) => {
    const topic = await Topic.findByPk(topicId);
    if (!topic) {
        throw createHttpError(404, 'Topic not found');
    }

    const existingVote = await TopicUpvote.findOne({
        where: { topic_id: topic.id, user_id: userId },
    });

    if (existingVote) {
        await existingVote.destroy();
        topic.upvotes = Math.max(0, (topic.upvotes || 0) - 1);
        await topic.save();
        return { message: 'Upvote removed', upvotes: topic.upvotes, upvoted: false };
    }

    await TopicUpvote.create({ topic_id: topic.id, user_id: userId });
    topic.upvotes = (topic.upvotes || 0) + 1;
    await topic.save();

    return { message: 'Topic upvoted', upvotes: topic.upvotes, upvoted: true };
};

const addTopicComment = async ({ topicId, content, userId }) => {
    const topic = await Topic.findByPk(topicId);
    if (!topic) {
        throw createHttpError(404, 'Topic not found');
    }

    const comment = await Comment.create({
        content: content.trim(),
        topic_id: topicId,
        created_by: userId,
    });

    const createdComment = await Comment.findByPk(comment.id, {
        include: { model: User, as: 'author', attributes: ['id', 'name', 'role'] },
    });

    return createdComment || comment;
};

module.exports = {
    getAllTopics,
    createTopic,
    getTopicById,
    upvoteTopic,
    addTopicComment,
};
