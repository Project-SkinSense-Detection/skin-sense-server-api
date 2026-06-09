import express from 'express';
import {
  createDetection,
  getUserDetections,
} from '../controllers/detection_controller.js';
import { getAIRecommendation } from '../controllers/ai_controller.js';
import { optionalAuth } from '../../../middlewares/auth.js';
import validate from '../../../middlewares/validate.js';
import {
  createDetectionSchema,
  aiRecommendationSchema,
} from '../validator/schema.js';

const router = express.Router();

router.use(optionalAuth);

// Detection routes
router.post('/', validate(createDetectionSchema), createDetection);
router.get('/', getUserDetections);

// AI route
router.post(
  '/recommendation',
  validate(aiRecommendationSchema),
  getAIRecommendation,
);

export default router;
