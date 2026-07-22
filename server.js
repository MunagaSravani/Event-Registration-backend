import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDb } from './config/db.js';
import eventRouter from './routes/events.js';
import registrationRouter from './routes/registrations.js';
import contactRouter from './routes/contact.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend connection
app.use(cors({
  origin: '*', // For demo purposes, allow all origins. Can be restricted to client URL in production.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// API Routes
app.use('/api/events', eventRouter);
app.use('/api/registrations', registrationRouter);
app.use('/api/contact', contactRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', database: process.env.DATABASE_TYPE || 'postgresql' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Express Error Handler:', err.stack);
  res.status(500).json({ error: 'Something went wrong on the server!' });
});

async function startServer() {
  try {
    // 1. Establish Database Connection
    await connectDb();

    // 2. Start Express app listener
    app.listen(PORT, () => {
      console.log(`===================================================`);
      console.log(`🚀 Server successfully started on port ${PORT}`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
      console.log(`===================================================`);
    });
  } catch (error) {
    console.error('Critical Server Initialization Error:', error.message);
    process.exit(1);
  }
}

startServer();
