import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Department from './models/Department.js';
import Doctor from './models/Doctor.js';
import Appointment from './models/Appointment.js';
import connectDB from './config/db.js';

dotenv.config();

connectDB();

const seedData = async () => {
    try {
        // Clear existing data
        await Appointment.deleteMany();
        await Doctor.deleteMany();
        await Department.deleteMany();
        await User.deleteMany();

        console.log('Data Cleared!');

        // Create Admin User
        const salt = await bcrypt.genSalt(10);
        const hashedAdminPassword = await bcrypt.hash('admin123', salt);

        const adminUser = await User.create({
            name: 'System Admin',
            email: 'admin@hospital.com',
            password: hashedAdminPassword,
            role: 'admin'
        });

        console.log('Admin User Created!');

        // Create Departments
        const departments = await Department.insertMany([
            { name: 'Cardiology', description: 'Heart and cardiovascular system' },
            { name: 'Neurology', description: 'Brain and nervous system' },
            { name: 'Orthopedics', description: 'Bones and muscles' },
            { name: 'Pediatrics', description: 'Children and infants medical care' }
        ]);

        console.log('Departments Created!');

        // Create initial Doctor users
        const hashedDoctorPassword = await bcrypt.hash('doctor123', salt);

        const doctorUser1 = await User.create({
            name: 'John Smith',
            email: 'john@hospital.com',
            password: hashedDoctorPassword,
            role: 'doctor'
        });

        const doctorUser2 = await User.create({
            name: 'Jane Doe',
            email: 'jane@hospital.com',
            password: hashedDoctorPassword,
            role: 'doctor'
        });

        console.log('Doctor Users Created!');

        // Link Doctors
        await Doctor.insertMany([
            {
                user: doctorUser1._id,
                department: departments[0]._id, // Cardiology
                specialization: 'Interventional Cardiology',
                experience: 15
            },
            {
                user: doctorUser2._id,
                department: departments[3]._id, // Pediatrics
                specialization: 'Neonatology',
                experience: 8
            }
        ]);

        console.log('Doctor Profiles Created!');

        // Create a Patient user for easy testing
        const hashedPatientPassword = await bcrypt.hash('patient123', salt);
        await User.create({
            name: 'Test Patient',
            email: 'patient@hospital.com',
            password: hashedPatientPassword,
            role: 'patient'
        });

        console.log('Test Patient User Created!');

        console.log('Data Imported Successfully!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedData();
