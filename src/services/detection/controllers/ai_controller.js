import geminiAI from '../../../config/gemini.js';
import response from '../../../utils/response.js';

export const getAIRecommendation = async (req, res, next) => {
  try {
    const { detections } = req.validated;

    const detectionText = detections
      .map((detection) => `${detection.label} (${detection.confidence}%)`)
      .join(', ');

    const prompt = `Anda adalah asisten dermatologi AI. Hasil deteksi: ${detectionText}. Berikan rekomendasi singkat dalam format JSON persis seperti struktur ini: { "deskripsi": "...", "penanganan": "...", "obat_bebas": "...", "peringatan": "..." }. Jawab hanya dengan JSON yang valid dan jangan mengubah nama penyakit menjadi bahasa Indonesia.`;

    const model = geminiAI.getGenerativeModel({
      model: 'gemini-3.1-flash-lite',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const recommendation = JSON.parse(responseText);

    return response(
      res,
      200,
      'Berhasil mendapatkan rekomendasi AI',
      recommendation,
    );
  } catch (error) {
    console.error('Error pada Gemini AI:', error);
    next(error);
  }
};
