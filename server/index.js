import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import leaderboardRoutes from './routes/leaderboard.js';
import { normalizeOrigin } from './lib/normalizeOrigin.js';

const {
  MONGODB_URI,
  JWT_SECRET,
  PORT = 4000,
  CLIENT_ORIGIN = 'http://localhost:5173',
} = process.env;

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI. Add it to the project root .env file.');
  process.exit(1);
}

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be set to a random value at least 32 characters long.');
  process.exit(1);
}

const app = express();
const allowedClientOrigin = normalizeOrigin(CLIENT_ORIGIN);
app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: allowedClientOrigin,
    credentials: true,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));
app.use('/api', (req, res, next) => {
  const origin = req.get('origin');
  if (
    req.method !== 'GET' &&
    req.method !== 'HEAD' &&
    origin !== allowedClientOrigin
  ) {
    return res.status(403).json({ message: 'Request origin is not allowed.' });
  }
  return next();
});

app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  return res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'database-unavailable',
  });
});
app.use('/api/auth', authRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use((_req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use((error, _req, res, _next) => {
  console.error('API request failed:', error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});

try {
  await mongoose.connect(MONGODB_URI);
  app.listen(Number(PORT), () => {
    console.log(`PortalMaze API listening on port ${PORT}`);
  });
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}
