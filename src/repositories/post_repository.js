import db from '../config/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

class PostRepository {
  async create(data) {
    try {
      const batch = db.batch();

      const postRef = db.collection('posts').doc();

      const newPost = {
        ...data,
        commentsCount: 0,
        upvoteCount: 0,
        downvoteCount: 0,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };

      batch.set(postRef, newPost);

      if (data.user_uid) {
        const userRef = db.collection('users').doc(data.user_uid);
        batch.update(userRef, {
          totalPosts: FieldValue.increment(1),
        });
      }

      await batch.commit();

      return {
        id: postRef.id,
        ...newPost,
      };
    } catch (error) {
      throw error;
    }
  }

  async findAll() {
    try {
      const snapshot = await db
        .collection('posts')
        .orderBy('createdAt', 'desc')
        .get();

      const posts = [];
      snapshot.forEach((doc) => {
        const rawData = doc.data();

        const { user_uid, cloudinary_public_id, ...safePostData } = rawData;

        posts.push({
          id: doc.id,
          ...safePostData,
        });
      });

      return posts;
    } catch (error) {
      throw error;
    }
  }

  async findById(postId) {
    try {
      const postRef = db.collection('posts').doc(postId);
      const postDoc = await postRef.get();

      if (!postDoc.exists) {
        return null;
      }

      return {
        id: postDoc.id,
        ...postDoc.data(),
      };
    } catch (error) {
      throw error;
    }
  }

  async findByUserUid(userUid) {
    try {
      const snapshot = await db
        .collection('posts')
        .where('user_uid', '==', userUid)
        .orderBy('createdAt', 'desc')
        .get();

      const posts = [];
      snapshot.forEach((doc) => {
        const rawData = doc.data();

        const { user_uid, cloudinary_public_id, ...safePostData } = rawData;

        posts.push({
          id: doc.id,
          ...safePostData,
        });
      });

      return posts;
    } catch (error) {
      throw error;
    }
  }

  async update(postId, data) {
    try {
      const postRef = db.collection('posts').doc(postId);

      await postRef.update({
        ...data,
        updatedAt: FieldValue.serverTimestamp(),
      });
    } catch (error) {
      throw error;
    }
  }

  async delete(postId, userUid) {
    try {
      const batch = db.batch();
      const postRef = db.collection('posts').doc(postId);

      batch.delete(postRef);

      if (userUid) {
        const userRef = db.collection('users').doc(userUid);
        batch.update(userRef, {
          totalPosts: FieldValue.increment(-1),
        });
      }

      await batch.commit();
    } catch (error) {
      throw error;
    }
  }

  async findWithFilters(filters) {
    try {
      let query = db.collection('posts');

      // Maksimal 10 elemen pencarian FireStore
      if (filters.tags && filters.tags.length > 0) {
        const searchTags = filters.tags
          .slice(0, 10)
          .map((tag) => tag.toLowerCase());
        query = query.where('tags', 'array-contains-any', searchTags);
      }

      const snapshot = await query.get();
      let posts = [];

      snapshot.forEach((doc) => {
        const rawData = doc.data();
        const { user_uid, cloudinary_public_id, ...safePostData } = rawData;

        posts.push({
          id: doc.id,
          ...safePostData,
        });
      });

      // Filter judul
      if (filters.title) {
        const searchTitle = filters.title.toLowerCase();
        posts = posts.filter((post) =>
          post.title.toLowerCase().includes(searchTitle),
        );
      }

      // Pengurutan total vote
      posts.sort((a, b) => {
        const scoreA = (a.upvoteCount || 0) - (a.downvoteCount || 0);
        const scoreB = (b.upvoteCount || 0) - (b.downvoteCount || 0);
        return scoreB - scoreA;
      });

      return posts;
    } catch (error) {
      throw error;
    }
  }
}

export default new PostRepository();
