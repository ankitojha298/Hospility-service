import mongoose from 'mongoose';

const aiChatLogSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Allow anonymous chats or explicit user
    },
    message: {
        type: String,
        required: true
    },
    response: {
        type: String,
        required: true
    }
}, { timestamps: true });

const AIChatLog = mongoose.model('AIChatLog', aiChatLogSchema);
export default AIChatLog;
