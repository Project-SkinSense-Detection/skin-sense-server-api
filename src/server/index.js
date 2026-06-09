import 'dotenv/config';
import express from 'express';
import ErrorHandler from '../middlewares/error.js';
import cors from 'cors';
import AuthRoutes from '../services/auth/routes/index.js';
import DetectionRoutes from '../services/detection/routes/index.js';
import ForumRoutes from '../services/forum/routes/index.js';

const app = express();

app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));

app.use('/auth', AuthRoutes);
app.use('/detection', DetectionRoutes);
app.use('/forum', ForumRoutes);

app.use(ErrorHandler);

export default app;
