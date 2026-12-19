const express = require('express');
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const { requireAdmin } = require('../middleware/authorize');
const { validateStatusUpdate, validateDepartmentUpdate } = require('../validators/adminValidator');

const router = express.Router();

router.put('/issues/:id/status', authMiddleware, requireAdmin, validateStatusUpdate, adminController.updateIssueStatus);
router.put('/issues/:id/department', authMiddleware, requireAdmin, validateDepartmentUpdate, adminController.updateIssueDepartment);
router.get('/analytics', authMiddleware, requireAdmin, adminController.getAnalytics);

module.exports = router;
