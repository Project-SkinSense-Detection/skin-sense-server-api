import db from '../config/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';
import { NotFoundError } from '../exceptions/index.js';

class UserRepository {
  async findById(userId) {
    try {
      const userDoc = await db.collection('users').doc(userId).get();

      if (!userDoc.exists) {
        throw new NotFoundError(`User dengan ID ${userId} tidak ditemukan`);
      }

      return {
        id: userId,
        ...userDoc.data(),
      };
    } catch (error) {
      throw error;
    }
  }

  async checkUserExists(userId) {
    try {
      const userDoc = await db.collection('users').doc(userId).get();
      if (!userDoc.exists) {
        return null;
      }
      return { id: userId, ...userDoc.data() };
    } catch (error) {
      throw error;
    }
  }

  async create(userId, googleData) {
    try {
      const newUser = {
        uid: userId,
        displayName: googleData.name || 'Guest',
        email: googleData.email,
        is_anonymous: false,
        photoURL: googleData.picture || null,
        gender: null,
        dateBirth: null,
        bio: null,
        totalDetections: 0,
        totalPosts: 0,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };

      await db.collection('users').doc(userId).set(newUser);

      return { id: userId, ...newUser };
    } catch (error) {
      throw error;
    }
  }

  async updateProfile(uid, data) {
    try {
      const userRef = db.collection('users').doc(uid);
      await userRef.update({
        ...data,
        updatedAt: FieldValue.serverTimestamp(),
      });
    } catch (error) {
      throw error;
    }
  }

  // async incrementTotalDetections(userId) {
  //   const userRef = db.collection('users').doc(userId);
  //   await userRef.update({
  //     totalDetections: FieldValue.increment(1),
  //   });
  // }

  // async incrementTotalPosts(userId) {
  //   const userRef = db.collection('users').doc(userId);
  //   await userRef.update({
  //     totalPosts: FieldValue.increment(1),
  //   });
  // }

  // async decrementTotalPosts(userId) {
  //   const userRef = db.collection('users').doc(userId);
  //   await userRef.update({
  //     totalPosts: FieldValue.increment(-1),
  //   });
  // }
}

export default new UserRepository();
