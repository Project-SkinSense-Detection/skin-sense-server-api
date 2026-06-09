import cloudinary from '../config/cloudinary.js';

export const deleteImageCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result !== 'ok') {
      console.warn(
        `Gagal menghapus gambar Cloudinary dengan ID ${publicId}. Status: ${result.result}`,
      );
    }

    return result;
  } catch (error) {
    return null;
  }
};
