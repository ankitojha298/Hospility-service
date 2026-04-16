import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';
import { uploadDepartmentMedia, getDepartmentMedia, deleteMedia } from '../controllers/mediaController.js';

const router = express.Router();

router.route('/').post(protect, admin, uploadDepartmentMedia);
router.route('/department/:departmentId').get(getDepartmentMedia);
router.route('/:id').delete(protect, admin, deleteMedia);

export default router;
