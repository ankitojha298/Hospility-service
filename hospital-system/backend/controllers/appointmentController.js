import Appointment from '../models/Appointment.js';
import { io } from '../server.js';
import Doctor from '../models/Doctor.js';

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private
export const bookAppointment = async (req, res) => {
    try {
        const { doctorId, departmentId, date } = req.body;

        // Determine the next token number for this doctor on this date
        // Compare date omitting time
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const todayAppointmentsCount = await Appointment.countDocuments({
            doctor: doctorId,
            date: { $gte: startOfDay, $lte: endOfDay }
        });

        const tokenNumber = todayAppointmentsCount + 1;

        const appointment = new Appointment({
            patient: req.user._id,
            doctor: doctorId,
            department: departmentId,
            date,
            tokenNumber
        });

        const createdAppointment = await appointment.save();

        // Notify clients about new queue additions
        io.to(`queue_${doctorId}`).emit('queue_updated', { message: 'New appointment booked' });

        res.status(201).json(createdAppointment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user appointments
// @route   GET /api/appointments/myappointments
// @access  Private
export const getMyAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({ patient: req.user._id })
            .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
            .populate('department', 'name')
            .sort({ date: -1 });
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get doctor appointments for today
// @route   GET /api/appointments/doctor
// @access  Private/Doctor
export const getDoctorAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const appointments = await Appointment.find({
            doctor: doctor._id
        })
            .populate('patient', 'name email')
            .sort({ date: 1, tokenNumber: 1 });

        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update appointment status (e.g., calling, completed)
// @route   PUT /api/appointments/:id/status
// @access  Private/Doctor
export const updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const appointment = await Appointment.findById(req.params.id);

        if (appointment) {
            appointment.status = status;
            await appointment.save();

            // Real-time update to patients waiting in queue
            io.to(`queue_${appointment.doctor}`).emit('appointment_status_changed', appointment);

            // If calling, emit specifically who is being called
            if (status === 'calling') {
                io.to(`queue_${appointment.doctor}`).emit('calling_token', appointment.tokenNumber);
            }

            res.json(appointment);
        } else {
            res.status(404).json({ message: 'Appointment not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get current doctor queue status (for patients)
// @route   GET /api/appointments/queue/:doctorId
// @access  Private
export const getDoctorQueue = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const currentAppointment = await Appointment.findOne({
            doctor: req.params.doctorId,
            date: { $gte: today, $lte: endOfDay },
            status: 'calling'
        }).sort({ tokenNumber: 1 });

        const totalRemaining = await Appointment.countDocuments({
            doctor: req.params.doctorId,
            date: { $gte: today, $lte: endOfDay },
            status: 'pending'
        })

        res.json({
            currentlyCalling: currentAppointment ? currentAppointment.tokenNumber : null,
            totalRemaining
        })

    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private/Admin
export const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({})
            .populate('patient', 'name email')
            .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
            .populate('department', 'name')
            .sort({ date: -1 });
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
