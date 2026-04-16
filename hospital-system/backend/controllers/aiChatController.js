import { GoogleGenerativeAI } from '@google/generative-ai';
import AIChatLog from '../models/AIChatLog.js';

// Initialize the Google Generative AI with the API Key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'MISSING_KEY');
const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    systemInstruction: "You are AI Salahkar, a hospital health assistant chatbot. Your role is to help patients understand symptoms, suggest possible causes, basic precautions, and recommend visiting the correct hospital department. \\n\\nImportant rules:\\n* Only answer health-related questions.\\n* Never provide dangerous medical advice.\\n* Never prescribe strong medicines.\\n* Suggest consulting a doctor for serious symptoms.\\n* Keep answers simple and helpful.\\n* If a user asks about politics, hacking, illegal activities, or unrelated questions, you MUST reply exactly: 'I\\'m AI Salahkar, your health assistant. I can only help with medical or health-related questions.'."
});

export const handleAiChat = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: 'AI Assistant is currently unavailable due to missing API configuration.' });
        }

        // Health-related keyword filtering (Basic first-pass filter)
        const normalizedMessage = message.toLowerCase();
        const disallowedKeywords = ['politics', 'hack', 'illegal', 'murder', 'steal', 'president', 'government'];

        // Check if the message contains explicit disallowed keywords BEFORE calling the API to save tokens
        const containsDisallowed = disallowedKeywords.some(keyword => normalizedMessage.includes(keyword));

        if (containsDisallowed) {
            const staticResponse = "I'm AI Salahkar, your health assistant. I can only help with medical or health-related questions.";

            // Log interaction
            await AIChatLog.create({
                patient: req.user ? req.user._id : null,
                message: message,
                response: staticResponse
            });

            return res.json({ response: staticResponse });
        }

        const result = await model.generateContent(message);
        const responseText = result.response.text();

        // Log interaction
        await AIChatLog.create({
            patient: req.user ? req.user._id : null,
            message: message,
            response: responseText
        });

        res.json({ response: responseText });
    } catch (error) {
        console.error('Error in AI Chat Controller:', error);
        res.status(500).json({ error: 'Failed to process AI request' });
    }
};
