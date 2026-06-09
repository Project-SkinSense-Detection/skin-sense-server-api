import { GoogleGenerativeAI } from '@google/generative-ai';

const geminiAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export default geminiAI;
