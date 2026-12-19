const createHttpError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const sendErrorResponse = (res, error, defaultStatus = 500) => {
    const status = error.statusCode || defaultStatus;
    res.status(status).json({ error: error.message });
};

module.exports = {
    createHttpError,
    sendErrorResponse,
};

