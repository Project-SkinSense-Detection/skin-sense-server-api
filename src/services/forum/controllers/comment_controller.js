import CommentRepository from '../../../repositories/comment_repository.js';
import UserRepository from '../../../repositories/user_repository.js';
import PostRepository from '../../../repositories/post_repository.js';
import { NotFoundError, ClientError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';

export const createComment = async (req, res, next) => {
  try {
    const { postId } = req.params;

    const userUid = req.user.uid;

    const { text } = req.validated;

    const commentData = {
      text,
      user_uid: userUid,
    };

    const savedComment = await CommentRepository.create(postId, commentData);

    if (!savedComment) {
      throw new NotFoundError('Postingan tidak ditemukan');
    }

    return response(res, 201, 'Komentar berhasil ditambahkan', savedComment);
  } catch (error) {
    next(error);
  }
};

export const getCommentsByPostId = async (req, res, next) => {
  try {
    const { postId } = req.params;

    const currentUserUid = req.user.uid;

    const rawComments = await CommentRepository.findByPostId(postId);

    if (!rawComments) {
      throw new NotFoundError('Postingan tidak ditemukan');
    }

    const enrichedComments = await Promise.all(
      rawComments.map(async (comment) => {
        const authorDoc = await UserRepository.checkUserExists(
          comment.user_uid,
        );

        const isAuthor = currentUserUid === comment.user_uid;
        const { user_uid, ...safeCommentData } = comment;

        return {
          ...safeCommentData,
          is_author: isAuthor,
          author: {
            name: authorDoc?.displayName || null,
            photo_URL: authorDoc?.photoURL || null,
          },
        };
      }),
    );

    return response(res, 200, 'Berhasil mengambil komentar', enrichedComments);
  } catch (error) {
    next(error);
  }
};

export const updateComment = async (req, res, next) => {
  try {
    const { postId, commentId } = req.params;
    const userUid = req.user.uid;
    const { text } = req.validated;

    const post = await PostRepository.findById(postId);
    if (!post) {
      throw new NotFoundError('Postingan tidak ditemukan');
    }

    const comment = await CommentRepository.findById(postId, commentId);
    if (!comment) {
      throw new NotFoundError('Komentar tidak ditemukan');
    }

    if (comment.user_uid !== userUid) {
      throw new ClientError(
        'Akses ditolak. User tidak memiliki wewenang untuk mengubah komentar',
        403,
      );
    }

    await CommentRepository.update(postId, commentId, text);

    return response(res, 200, 'Komentar berhasil diperbarui', {
      commentId,
      text,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const { postId, commentId } = req.params;
    const userUid = req.user.uid;

    const post = await PostRepository.findById(postId);
    if (!post) {
      throw new NotFoundError('Postingan tidak ditemukan');
    }

    const comment = await CommentRepository.findById(postId, commentId);
    if (!comment) {
      throw new NotFoundError('Komentar tidak ditemukan');
    }

    if (comment.user_uid !== userUid) {
      throw new ClientError(
        'Akses ditolak. User tidak memiliki wewenang untuk menghapus komentar',
        403,
      );
    }

    await CommentRepository.delete(postId, commentId);

    return response(res, 200, 'Komentar berhasil dihapus');
  } catch (error) {
    next(error);
  }
};
