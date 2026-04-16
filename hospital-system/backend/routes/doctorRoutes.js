import express from 'express';
import { getDoctors, createDoctor, deleteDoctor, getDoctorProfile } from '../controllers/doctorController.js';
import { protect, admin, doctor } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getDoctors)
    .post(protect, admin, createDoctor);

router.route('/profile')
    .get(protect, doctor, getDoctorProfile);

router.route('/:id')
    .delete(protect, admin, deleteDoctor);

export default router;
