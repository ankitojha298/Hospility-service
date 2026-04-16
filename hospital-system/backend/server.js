import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';

dotenv.config();

// Connect Database
connectDB();

const app = express();
const httpServer = createServer(app);
export const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:4173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Init Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4173'],
  credentials: true
}));

import authRoutes from './routes/authRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import symptomCheckRoutes from './routes/symptomCheckRoutes.js';
import aiChatRoutes from './routes/aiChatRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

app.get('/', (req, res) => res.send('API Running'));

// Define Routes
app.use('/api/auth', authRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/symptom-check', symptomCheckRoutes);
app.use('/api/ai-salahkar', aiChatRoutes);
app.use('/api/admin', adminRoutes);

// Make uploads folder static
const __dirname = path.resolve();
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// Socket.io connection
io.on('connection', (socket) => {
  console.log('New client connected', socket.id);

  // Join a personal room based on userId for direct messages
  socket.on('join_chat', (userId) => {
    socket.join(`chat_${userId}`);
  });

  // Send a message to a specific user
  socket.on('send_message', (data) => {
    if (!data) return;
    try {
      // data object is the populated message from MongoDB. 
      // It has data.receiver._id
      const receiverId = data.receiver ? data.receiver._id : data.receiverId;
      if (receiverId) {
        io.to(`chat_${receiverId}`).emit('receive_message', data);
      }
    } catch (error) {
      console.error('Error in send_message socket event:', error);
    }
  });

  // Example: Room for patients waiting for a specific doctor
  socket.on('join_doctor_queue', (doctorId) => {
    if (!doctorId) return;
    socket.join(`queue_${doctorId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 5001;

httpServer.listen(PORT, () => console.log(`Server started on port ${PORT}`));
// triggering nodemon restart
