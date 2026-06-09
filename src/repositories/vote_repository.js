import db from '../config/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

class VoteRepository {
  async toggleVote(postId, userUid, voteType) {
    try {
      const batch = db.batch();
      const postRef = db.collection('posts').doc(postId);
      const voteRef = postRef.collection('votes').doc(userUid);

      const postDoc = await postRef.get();
      if (!postDoc.exists) {
        return null;
      }

      const voteDoc = await voteRef.get();

      // Kondisi: User belum vote
      if (!voteDoc.exists) {
        batch.set(voteRef, {
          type: voteType,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });

        const incrementField =
          voteType === 'upvote'
            ? { upvoteCount: FieldValue.increment(1) }
            : { downvoteCount: FieldValue.increment(1) };

        batch.update(postRef, incrementField);

        await batch.commit();
        return `Berhasil melakukan ${voteType}`;
      }

      // Kondisi: User vote sama jadi netral
      const currentVoteType = voteDoc.data().type;

      if (currentVoteType === voteType) {
        batch.delete(voteRef);

        const decrementField =
          currentVoteType === 'upvote'
            ? { upvoteCount: FieldValue.increment(-1) }
            : { downvoteCount: FieldValue.increment(-1) };

        batch.update(postRef, decrementField);

        await batch.commit();
        return 'Vote berhasil dihapus';
      }

      // Kondisi: User ganti vote
      batch.update(voteRef, {
        type: voteType,
        updatedAt: FieldValue.serverTimestamp(),
      });

      const switchFields =
        voteType === 'upvote'
          ? {
              upvoteCount: FieldValue.increment(1),
              downvoteCount: FieldValue.increment(-1),
            }
          : {
              upvoteCount: FieldValue.increment(-1),
              downvoteCount: FieldValue.increment(1),
            };

      batch.update(postRef, switchFields);

      await batch.commit();
      return `Vote berhasil diubah menjadi ${voteType}`;
    } catch (error) {
      throw error;
    }
  }
}

export default new VoteRepository();
