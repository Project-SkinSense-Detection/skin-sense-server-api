import PostRepository from '../../../repositories/post_repository.js';
import UserRepository from '../../../repositories/user_repository.js';
import { NotFoundError, ClientError } from '../../../exceptions/index.js';
import { deleteImageCloudinary } from '../../../utils/cloudinary_helper.js';
import response from '../../../utils/response.js';

export const createPost = async (req, res, next) => {
  try {
    const userUid = req.user.uid;
    const { title, content, tags, image_URL, cloudinary_public_id } =
      req.validated;

    const postData = {
      title,
      content,
      tags,
      image_URL: image_URL || null,
      cloudinary_public_id: cloudinary_public_id || null,
      user_uid: userUid,
    };

    const savedPost = await PostRepository.create(postData);

    return response(res, 201, 'Postingan berhasil dibuat');
  } catch (error) {
    next(error);
  }
};

export const getAllPosts = async (req, res, next) => {
  try {
    const posts = await PostRepository.findAll();

    return response(res, 200, 'Berhasil mengambil seluruh postingan', posts);
  } catch (error) {
    next(error);
  }
};

export const getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await PostRepository.findById(id);
    if (!post) {
      throw new NotFoundError('Postingan tidak ditemukan');
    }

    const authorDoc = await UserRepository.checkUserExists(post.user_uid);

    const currentUserId = req.user?.uid;
    const isAuthor = currentUserId ? currentUserId === post.user_uid : false;

    const { user_uid, cloudinary_public_id, ...safePostData } = post;

    const postResponse = {
      ...safePostData,
      is_author: isAuthor,
      author: {
        name: authorDoc?.displayName || null,
        photo_URL: authorDoc?.photoURL || null,
      },
    };

    return response(
      res,
      200,
      'Berhasil mengambil detail postingan',
      postResponse,
    );
  } catch (error) {
    next(error);
  }
};

export const getUserHistoryPosts = async (req, res, next) => {
  try {
    const userUid = req.user.uid;

    const userPosts = await PostRepository.findByUserUid(userUid);

    return response(
      res,
      200,
      'Berhasil mengambil riwayat postingan user',
      userPosts,
    );
  } catch (error) {
    next(error);
  }
};

export const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userUid = req.user.uid;
    const { title, content, tags, image_URL, cloudinary_public_id } =
      req.validated;

    const post = await PostRepository.findById(id);
    if (!post) {
      throw new NotFoundError('Postingan tidak ditemukan');
    }

    if (post.user_uid !== userUid) {
      throw new ClientError(
        'Akses ditolak. User tidak memiliki wewenang untuk mengubah postingan',
        403,
      );
    }

    const updateData = {
      title,
      content,
      tags,
      image_URL: image_URL || null,
      cloudinary_public_id: cloudinary_public_id || null,
    };

    await PostRepository.update(id, updateData);

    return response(res, 200, 'Postingan berhasil diperbarui');
  } catch (error) {
    next(error);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userUid = req.user.uid;

    const post = await PostRepository.findById(id);
    if (!post) {
      throw new NotFoundError('Postingan tidak ditemukan');
    }

    if (post.user_uid !== userUid) {
      throw new ClientError(
        'Akses ditolak. User tidak memiliki wewenang untuk menghapus postingan',
        403,
      );
    }

    if (post.cloudinary_public_id) {
      deleteImageCloudinary(post.cloudinary_public_id).catch((err) =>
        console.error('Terjadi error pada Cloudinary:', err),
      );
    }

    await PostRepository.delete(id, userUid);

    return response(res, 200, 'Postingan berhasil dihapus');
  } catch (error) {
    next(error);
  }
};

export const searchPosts = async (req, res, next) => {
  try {
    const { title, tags } = req.query;

    // .filter(Boolean) untuk mencegah elemen string kosong di koma ganda (contoh: "acne,,obat")
    const parsedTags = tags
      ? tags
          .split(',')
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean)
      : [];

    const criteria = {
      title,
      tags: parsedTags,
    };

    const filteredPosts = await PostRepository.findWithFilters(criteria);

    return response(
      res,
      200,
      'Berhasil mendapatkan hasil pencarian postingan',
      filteredPosts,
    );
  } catch (error) {
    next(error);
  }
};
