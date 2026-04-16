import express from 'express';
import { bookAppointment, getMyAppointments, getDoctorAppointments, updateAppointmentStatus, getDoctorQueue, getAllAppointments } from '../controllers/appointmentController.js';
import { protect, doctor, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, bookAppointment)
    .get(protect, admin, getAllAppointments);

router.route('/myappointments')
    .get(protect, getMyAppointments);

router.route('/doctor')
    .get(protect, doctor, getDoctorAppointments);

router.route('/:id/status')
    .put(protect, doctor, updateAppointmentStatus);

router.route('/queue/:doctorId')
    .get(protect, getDoctorQueue);

export default router;
