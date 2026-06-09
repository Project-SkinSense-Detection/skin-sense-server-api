import db from '../config/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

class DetectionRepository {
  async create(data) {
    try {
      const batch = db.batch();

      const detectionRef = db.collection('detections').doc();
      const newDetection = {
        ...data,
        createdAt: FieldValue.serverTimestamp(),
      };

      batch.set(detectionRef, newDetection);

      if (data.user_uid && data.is_anonymous !== true) {
        const userRef = db.collection('users').doc(data.user_uid);
        batch.update(userRef, {
          totalDetections: FieldValue.increment(1),
        });
      }

      await batch.commit();

      return {
        id: detectionRef.id,
        ...newDetection,
      };
    } catch (error) {
      throw error;
    }
  }

  async findByUserUid(userUid) {
    try {
      const snapshot = await db
        .collection('detections')
        .where('user_uid', '==', userUid)
        .orderBy('createdAt', 'desc')
        .get();

      const detections = [];
      snapshot.forEach((doc) => {
        const rawData = doc.data();
        const { user_uid, cloudinary_public_id, ...safeDetectionData } =
          rawData;

        detections.push({
          id: doc.id,
          ...safeDetectionData,
        });
      });

      return detections;
    } catch (error) {
      throw error;
    }
  }
}

export default new DetectionRepository();
