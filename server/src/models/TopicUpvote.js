const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Topic = require('./Topic');

const TopicUpvote = sequelize.define(
    'TopicUpvote',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        topic_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        indexes: [
            {
                unique: true,
                fields: ['user_id', 'topic_id'],
            },
        ],
    }
);

TopicUpvote.belongsTo(User, { foreignKey: 'user_id' });
TopicUpvote.belongsTo(Topic, { foreignKey: 'topic_id' });

module.exports = TopicUpvote;
