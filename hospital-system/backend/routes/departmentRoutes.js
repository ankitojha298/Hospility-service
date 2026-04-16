import express from 'express';
import { getDepartments, createDepartment, deleteDepartment } from '../controllers/departmentController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getDepartments)
    .post(protect, admin, createDepartment);

router.route('/:id')
    .delete(protect, admin, deleteDepartment);

export default router;
