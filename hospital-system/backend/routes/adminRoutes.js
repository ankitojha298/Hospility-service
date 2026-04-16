import express from 'express';
import { getAdminAnalytics, getAllPatients, getAiLogs } from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/analytics', protect, admin, getAdminAnalytics);
router.get('/patients', protect, admin, getAllPatients);
router.get('/ai-logs', protect, admin, getAiLogs);

export default router;
