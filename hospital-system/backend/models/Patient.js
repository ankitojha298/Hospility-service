import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    address: {
        type: String,
        default: '',
    },
    pin: {
        type: String,
        default: '',
    },
    importantDetails: {
        type: String,
        default: '',
    },
    bloodGroup: {
        type: String,
        default: '',
    },
    height: {
        type: String,
        default: '',
    },
    weight: {
        type: String,
        default: '',
    },
    emergencyContact: {
        type: String,
        default: '',
    }
}, { timestamps: true });

const Patient = mongoose.model('Patient', patientSchema);
export default Patient;
