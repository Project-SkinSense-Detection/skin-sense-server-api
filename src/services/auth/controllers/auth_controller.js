import UserRepository from '../../../repositories/user_repository.js';
import response from '../../../utils/response.js';

export const googleLogin = async (req, res, next) => {
  try {
    const { uid, email, name, picture } = req.user;

    const existingUser = await UserRepository.checkUserExists(uid);

    if (existingUser) {
      const isProfileChanged =
        existingUser.displayName !== name || existingUser.photoURL !== picture;

      if (isProfileChanged) {
        const updatedData = { displayName: name, photoURL: picture };

        // Update username dan profil secara latar belakang
        UserRepository.updateProfile(uid, updatedData).catch((err) =>
          console.error(`Gagal update username dan profil user ${uid}:`, err),
        );

        const updatedUser = { ...existingUser, ...updatedData };
        return response(
          res,
          200,
          'Berhasil login (Profil berhasil update)',
          updatedUser,
        );
      }

      return response(res, 200, 'Berhasil login', existingUser);
    }

    const googleData = { email, name, picture };
    const newUser = await UserRepository.create(uid, googleData);

    return response(res, 201, 'Akun berhasil dibuat', newUser);
  } catch (error) {
    next(error);
  }
};
