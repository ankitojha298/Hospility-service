import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public
export const getDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find({})
            .populate('user', 'name email photoUrl')
            .populate('department', 'name text');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a doctor (admin adds doctor to system)
// @route   POST /api/doctors
// @access  Private/Admin
export const createDoctor = async (req, res) => {
    try {
        const { name, email, password, department, specialization, experience, qualification, college, availableDays } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'doctor'
        });

        const doctor = new Doctor({
            user: user._id,
            department,
            specialization,
            experience,
            qualification,
            college,
            availableDays
        });

        const createdDoctor = await doctor.save();
        res.status(201).json(createdDoctor);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a doctor
// @route   DELETE /api/doctors/:id
// @access  Private/Admin
export const deleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);

        if (doctor) {
            await User.findByIdAndDelete(doctor.user);
            await doctor.deleteOne();
            res.json({ message: 'Doctor and associated user removed' });
        } else {
            res.status(404).json({ message: 'Doctor not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in doctor profile
// @route   GET /api/doctors/profile
// @access  Private/Doctor
export const getDoctorProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id })
            .populate('user', 'name email photoUrl')
            .populate('department', 'name text description');

        if (doctor) {
            res.json(doctor);
        } else {
            res.status(404).json({ message: 'Doctor profile not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
