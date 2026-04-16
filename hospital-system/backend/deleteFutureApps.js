import mongoose from 'mongoose';
import Appointment from './models/Appointment.js';

mongoose.connect('mongodb://127.0.0.1:27017/hospitality').then(async () => {
    const res = await Appointment.deleteMany({ date: { $gt: new Date('2100-01-01') } });
    console.log('Deleted appointments:', res.deletedCount);
    process.exit(0);
}).catch(e => console.error(e));
