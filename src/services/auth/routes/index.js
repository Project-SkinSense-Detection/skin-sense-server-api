import express from 'express';
import { googleLogin } from '../controllers/auth_controller.js';
import { requireAuth } from '../../../middlewares/auth.js';

const router = express.Router();

router.post('/google', requireAuth, googleLogin);

export default router;
