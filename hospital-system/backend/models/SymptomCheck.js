import mongoose from 'mongoose';

const symptomCheckSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    symptoms: {
        type: String,
        required: true,
    },
    suggestedDepartment: {
        type: String,
        required: true,
    },
    painLevel: {
        type: Number,
        required: true,
        min: 1,
        max: 10
    },
    duration: {
        type: String,
        required: true
    },
    urgency: {
        type: String, // Low, Medium, High
        required: true,
    },
    possibleCondition: {
        type: String,
    },
    recommendation: {
        type: String,
    }
}, { timestamps: true });

const SymptomCheck = mongoose.model('SymptomCheck', symptomCheckSchema);
export default SymptomCheck;
