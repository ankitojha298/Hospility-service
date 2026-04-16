import express from 'express';
import { analyzeSymptoms, getMyChecks } from '../controllers/symptomCheckController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, analyzeSymptoms);
router.get('/', protect, getMyChecks);

export default router;
