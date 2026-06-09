import Joi from 'joi';

export const createDetectionSchema = Joi.object({
  image_URL: Joi.string().uri().required(),
  cloudinary_public_id: Joi.string().required(),
});

export const aiRecommendationSchema = Joi.object({
  detections: Joi.array()
    .items(
      Joi.object({
        label: Joi.string().required(),
        confidence: Joi.number().min(0).max(100).required(),
      }),
    )
    .min(1)
    .required(),
});
