const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Event = require('./Event');

const EventInterest = sequelize.define(
    'EventInterest',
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
        event_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        indexes: [
            {
                unique: true,
                fields: ['user_id', 'event_id'],
            },
        ],
    }
);

EventInterest.belongsTo(User, { foreignKey: 'user_id' });
EventInterest.belongsTo(Event, { foreignKey: 'event_id' });

module.exports = EventInterest;
