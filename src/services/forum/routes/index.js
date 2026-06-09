import express from 'express';
import {
  createPost,
  getAllPosts,
  getPostById,
  getUserHistoryPosts,
  updatePost,
  deletePost,
  searchPosts,
} from '../controllers/forum_controller.js';
import {
  createComment,
  getCommentsByPostId,
  updateComment,
  deleteComment,
} from '../controllers/comment_controller.js';
import { handleVote } from '../controllers/vote_controller.js';
import { requireAuth, optionalAuth } from '../../../middlewares/auth.js';
import validate from '../../../middlewares/validate.js';
import {
  createPostSchema,
  filterPostSchema,
  createCommentSchema,
  voteSchema,
} from '../validator/schema.js';

const router = express.Router();

// post routes
router.post('/posts', requireAuth, validate(createPostSchema), createPost);
router.get('/posts', optionalAuth, getAllPosts);
router.get(
  '/posts/search',
  optionalAuth,
  validate(filterPostSchema, 'query'),
  searchPosts,
);
router.get('/posts/me', requireAuth, getUserHistoryPosts);
router.get('/posts/:id', optionalAuth, getPostById);
router.put('/posts/:id', requireAuth, validate(createPostSchema), updatePost);
router.delete('/posts/:id', requireAuth, deletePost);

// comment routes
router.post(
  '/posts/:postId/comments',
  requireAuth,
  validate(createCommentSchema),
  createComment,
);
router.get('/posts/:postId/comments', requireAuth, getCommentsByPostId);
router.put(
  '/posts/:postId/comments/:commentId',
  requireAuth,
  validate(createCommentSchema),
  updateComment,
);
router.delete('/posts/:postId/comments/:commentId', requireAuth, deleteComment);

// vote route
router.post(
  '/posts/:postId/vote',
  requireAuth,
  validate(voteSchema),
  handleVote,
);

export default router;
