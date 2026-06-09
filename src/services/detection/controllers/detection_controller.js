import DetectionRepository from '../../../repositories/detection_repository.js';
import UserRepository from '../../../repositories/user_repository.js';
import { fetchAIDetection } from '../../../utils/ai_api.js';
import response from '../../../utils/response.js';

export const createDetection = async (req, res, next) => {
  try {
    const { image_URL, cloudinary_public_id } = req.validated;

    const aiResult = await fetchAIDetection(image_URL);

    const { uid, isAnonymous } = req.user;

    const top_3_result = aiResult.top_3_predictions.map((prediction) => {
      return {
        confidence: prediction.confidence.toFixed(2),
        ...prediction,
      };
    });

    const detectionData = {
      image_URL,
      cloudinary_public_id,
      label: aiResult.class,
      confidence: aiResult.confidence.toFixed(2),
      top_3_result,
      is_anonymous: isAnonymous,
      user_uid: uid,
    };

    const savedDetection = await DetectionRepository.create(detectionData);

    return response(res, 201, 'Deteksi berhasil', savedDetection);
  } catch (error) {
    next(error);
  }
};

export const getUserDetections = async (req, res, next) => {
  try {
    const { uid } = req.user;

    const detections = await DetectionRepository.findByUserUid(uid);

    return response(res, 200, 'Berhasil mengambil riwayat deteksi', detections);
  } catch (error) {
    next(error);
  }
};
