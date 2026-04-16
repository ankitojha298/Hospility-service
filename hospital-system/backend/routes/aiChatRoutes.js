import express from 'express';
import { handleAiChat } from '../controllers/aiChatController.js';

const router = express.Router();

router.post('/', handleAiChat);

export default router;
