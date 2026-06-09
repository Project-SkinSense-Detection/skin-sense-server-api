import axios from 'axios';
import FormData from 'form-data';

export const fetchAIDetection = async (imageUrl) => {
  try {
    const detectionImage = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
    });

    const formData = new FormData();
    formData.append('file', detectionImage.data, {
      filename: 'image.jpg',
      contentType: detectionImage.headers['content-type'] || 'image/jpeg',
    });

    const aiModelUrl = process.env.AI_MODEL_API_URL;
    const aiResponse = await axios.post(aiModelUrl, formData, {
      headers: {
        ...formData.getHeaders(),
        'ngrok-skip-browser-warning': 'true',
      },
    });

    return aiResponse.data;
  } catch (error) {
    console.error(
      'Error AI Model Server:',
      error.response?.data || error.message,
    );
    throw new Error('Gagal deteksi melalui server AI.');
  }
};
