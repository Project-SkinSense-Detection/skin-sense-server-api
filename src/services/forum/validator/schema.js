import Joi from 'joi';

export const createPostSchema = Joi.object({
  title: Joi.string().min(5).max(100).required(),
  content: Joi.string().min(10).required(),
  tags: Joi.array().items(Joi.string()).max(5).required(),
  image_URL: Joi.string().uri().allow(null, '').optional(),
  cloudinary_public_id: Joi.string().allow(null, '').optional(),
});

export const filterPostSchema = Joi.object({
  title: Joi.string().optional().allow(''),
  tags: Joi.string().optional().allow(''),
});

export const createCommentSchema = Joi.object({
  text: Joi.string().min(1).required(),
});

export const voteSchema = Joi.object({
  type: Joi.string().valid('upvote', 'downvote').required(),
});
