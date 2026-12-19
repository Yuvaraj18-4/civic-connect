const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const { User } = require('../models');
const { generateAuthToken, generateResetToken } = require('../utils/tokenUtils');
const { createHttpError } = require('../utils/httpError');

const findUserByEmailInsensitive = (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    return User.findOne({
        where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), normalizedEmail),
    });
};

const registerUser = async ({ name, email, password, location }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await findUserByEmailInsensitive(normalizedEmail);
    if (existingUser) {
        throw createHttpError(400, 'Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        location: location ? location.trim() : null,
    });

    const token = generateAuthToken(user);

    return {
        message: 'User registered successfully',
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            location: user.location,
        },
    };
};

const loginUser = async ({ email, password }) => {
    const user = await findUserByEmailInsensitive(email);
    if (!user) {
        throw createHttpError(400, 'User not found');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw createHttpError(400, 'Invalid credentials');
    }

    const token = generateAuthToken(user);

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            location: user.location,
        },
    };
};

const getCurrentUser = async (userId) => {
    const user = await User.findByPk(userId, {
        attributes: ['id', 'name', 'email', 'role', 'location', 'interests', 'profilePicture', 'createdAt'],
    });
    if (!user) {
        throw createHttpError(404, 'User not found');
    }
    return user;
};

const updateUserProfile = async (userId, { name, location }) => {
    const user = await User.findByPk(userId);
    if (!user) {
        throw createHttpError(404, 'User not found');
    }

    if (name && name.trim()) user.name = name.trim();
    if (location !== undefined) user.location = location ? location.trim() : null;

    await user.save();

    const updatedUserData = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
    };

    return {
        message: 'Profile updated successfully',
        user: updatedUserData,
        ...updatedUserData,
    };
};

const createPasswordResetToken = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await findUserByEmailInsensitive(normalizedEmail);
    if (!user) {
        throw createHttpError(404, 'User not found with this email');
    }

    const token = generateResetToken();
    const expires = Date.now() + 3600000; // 1 hour

    user.resetPasswordToken = token;
    user.resetPasswordExpires = expires;
    await user.save();

    console.log('Generated reset token for user:', normalizedEmail, token);
    return { message: 'Password reset token generated', token };
};

const resetPasswordWithToken = async ({ token, newPassword }) => {
    const user = await User.findOne({
        where: {
            resetPasswordToken: token,
            resetPasswordExpires: { [Op.gt]: Date.now() },
        },
    });

    if (!user) {
        throw createHttpError(400, 'Invalid or expired token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return { message: 'Password reset successfully' };
};

module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    updateUserProfile,
    createPasswordResetToken,
    resetPasswordWithToken,
};
