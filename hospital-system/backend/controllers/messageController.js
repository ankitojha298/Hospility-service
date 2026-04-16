import Message from '../models/Message.js';

export const getMessages = async (req, res) => {
    try {
        const { userId } = req.params; // The other user (doctor or patient)
        const myId = req.user._id;

        const messages = await Message.find({
            $or: [
                { sender: myId, receiver: userId },
                { sender: userId, receiver: myId }
            ]
        }).sort({ createdAt: 1 }).populate('sender', 'name role').populate('receiver', 'name role');

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { receiverId, text } = req.body;
        const senderId = req.user._id;

        const message = await Message.create({
            sender: senderId,
            receiver: receiverId,
            text
        });

        // Populate to match the GET request format
        const populatedMessage = await Message.findById(message._id).populate('sender', 'name role').populate('receiver', 'name role');

        res.status(201).json(populatedMessage);
    } catch (error) {
        console.error("Error sending message:", error);
        res.status(500).json({ message: error.message });
    }
};
