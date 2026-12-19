const adminService = require('../services/adminService');
const { sendErrorResponse } = require('../utils/httpError');

const updateIssueStatus = async (req, res) => {
    try {
        const issue = await adminService.updateIssueStatus(req.params.id, req.body.status);
        res.json(issue);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const updateIssueDepartment = async (req, res) => {
    try {
        const issue = await adminService.updateIssueDepartment(req.params.id, req.body.department);
        res.json(issue);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

const getAnalytics = async (req, res) => {
    try {
        const analytics = await adminService.getAnalytics();
        res.json(analytics);
    } catch (error) {
        sendErrorResponse(res, error, 500);
    }
};

module.exports = {
    updateIssueStatus,
    updateIssueDepartment,
    getAnalytics,
};

