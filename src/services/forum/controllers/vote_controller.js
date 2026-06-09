import VoteRepository from '../../../repositories/vote_repository.js';
import { NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';

export const handleVote = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const userUid = req.user.uid;
    const { type } = req.validated;

    const resultMessage = await VoteRepository.toggleVote(
      postId,
      userUid,
      type,
    );

    if (!resultMessage) {
      throw new NotFoundError('Postingan tidak ditemukan');
    }

    return response(res, 200, resultMessage);
  } catch (error) {
    next(error);
  }
};
