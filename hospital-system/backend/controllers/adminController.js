import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Department from '../models/Department.js';
import Appointment from '../models/Appointment.js';
import AIChatLog from '../models/AIChatLog.js';

// @desc    Get hospital analytics dashboard data
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getAdminAnalytics = async (req, res) => {
    try {
        const totalDoctors = await Doctor.countDocuments();
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalDepartments = await Department.countDocuments();

        // Today's boundaries
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const totalAppointmentsToday = await Appointment.countDocuments({
            date: { $gte: todayStart, $lte: todayEnd }
        });

        const pendingAppointments = await Appointment.countDocuments({ status: 'Pending' });

        // Simple aggregation for patient visits (approximate by appointments per day over last 7 days)
        const last7Days = new Date(todayStart);
        last7Days.setDate(last7Days.getDate() - 6);

        const appointmentsLastWeek = await Appointment.find({
            date: { $gte: last7Days, $lte: todayEnd }
        }).sort({ date: 1 });

        // Build array of dates
        const dailyVisits = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(last7Days);
            d.setDate(d.getDate() + i);
            const dateString = d.toISOString().split('T')[0];
            const count = appointmentsLastWeek.filter(a => new Date(a.date).toISOString().split('T')[0] === dateString).length;
            dailyVisits.push({ name: d.toLocaleDateString('en-US', { weekday: 'short' }), visits: count });
        }

        // Workload per department
        const departments = await Department.find({});
        const workloadData = [];
        for (const dept of departments) {
            const appts = await Appointment.countDocuments({ department: dept._id });
            workloadData.push({ name: dept.name, appointments: appts });
        }

        res.json({
            stats: {
                totalDoctors,
                totalPatients,
                totalDepartments,
                totalAppointmentsToday,
                pendingAppointments
            },
            charts: {
                dailyVisits,
                workloadData
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all patients
// @route   GET /api/admin/patients
// @access  Private/Admin
export const getAllPatients = async (req, res) => {
    try {
        const patients = await User.find({ role: 'patient' }).select('-password');

        // Get appointment count for each
        const patientsWithStats = await Promise.all(patients.map(async (patient) => {
            const apptCount = await Appointment.countDocuments({ patient: patient._id });
            return {
                ...patient.toObject(),
                totalAppointments: apptCount
            };
        }));

        res.json(patientsWithStats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get AI Chat logs
// @route   GET /api/admin/ai-logs
// @access  Private/Admin
export const getAiLogs = async (req, res) => {
    try {
        const logs = await AIChatLog.find()
            .populate('patient', 'name email')
            .sort({ createdAt: -1 })
            .limit(100);
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
