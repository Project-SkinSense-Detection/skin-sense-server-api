import { getAuth } from 'firebase-admin/auth';
import { ClientError } from '../exceptions/index.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ClientError(
        'Token Google Account tidak ditemukan atau format salah',
        401,
      );
    }

    const token = authHeader.split(' ')[1];

    const decodedToken = await getAuth().verifyIdToken(token);

    req.user = decodedToken;

    next();
  } catch (error) {
    if (error.code && error.code.startsWith('auth/')) {
      next(new ClientError('Token tidak valid atau sudah kedaluwarsa', 401));
    } else {
      next(error);
    }
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ClientError('Akses ditolak, token tidak ditemukan', 401);
    }

    const token = authHeader.split(' ')[1];

    const decodedToken = await getAuth().verifyIdToken(token);

    const isAnonymous = decodedToken.firebase?.sign_in_provider === 'anonymous';

    req.user = { ...decodedToken, isAnonymous };

    next();
  } catch (error) {
    if (error.code && error.code.startsWith('auth/')) {
      next(new ClientError('Token tidak valid atau sudah kedaluwarsa', 401));
    } else {
      next(error);
    }
  }
};
