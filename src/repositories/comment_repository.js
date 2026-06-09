import db from '../config/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

class CommentRepository {
  async create(postId, data) {
    try {
      const postRef = db.collection('posts').doc(postId);

      const postDoc = await postRef.get();
      if (!postDoc.exists) {
        return null;
      }

      const commentRef = postRef.collection('comments').doc();

      const newComment = {
        ...data,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };

      const batch = db.batch();

      batch.set(commentRef, newComment);

      batch.update(postRef, {
        commentsCount: FieldValue.increment(1),
      });

      await batch.commit();

      return {
        id: commentRef.id,
        ...newComment,
      };
    } catch (error) {
      throw error;
    }
  }

  async findByPostId(postId) {
    try {
      const postRef = db.collection('posts').doc(postId);

      const postDoc = await postRef.get();
      if (!postDoc.exists) {
        return null;
      }

      const snapshot = await postRef
        .collection('comments')
        .orderBy('createdAt', 'asc')
        .get();

      const comments = [];
      snapshot.forEach((doc) => {
        comments.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      return comments;
    } catch (error) {
      throw error;
    }
  }

  async findById(postId, commentId) {
    try {
      const commentRef = db
        .collection('posts')
        .doc(postId)
        .collection('comments')
        .doc(commentId);
      const doc = await commentRef.get();

      if (!doc.exists) {
        return null;
      }

      return { id: doc.id, ...doc.data() };
    } catch (error) {
      throw error;
    }
  }

  async update(postId, commentId, text) {
    try {
      const commentRef = db
        .collection('posts')
        .doc(postId)
        .collection('comments')
        .doc(commentId);

      await commentRef.update({
        text,
        updatedAt: FieldValue.serverTimestamp(),
      });
    } catch (error) {
      throw error;
    }
  }

  async delete(postId, commentId) {
    try {
      const batch = db.batch();

      const postRef = db.collection('posts').doc(postId);
      const commentRef = postRef.collection('comments').doc(commentId);

      batch.delete(commentRef);

      batch.update(postRef, {
        commentsCount: FieldValue.increment(-1),
      });

      await batch.commit();
    } catch (error) {
      throw error;
    }
  }
}

export default new CommentRepository();
