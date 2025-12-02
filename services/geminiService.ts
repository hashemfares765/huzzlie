import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateAdDescription = async (title: string, category: string, location: string, lang: 'en' | 'ar'): Promise<string> => {
  if (!apiKey) {
    console.warn("No API Key provided for Gemini");
    return lang === 'ar' 
      ? "يرجى تقديم وصف مفصل..." 
      : "Please provide a detailed description...";
  }

  try {
    const prompt = `
      You are an expert copywriter for a Syrian marketplace app called Huzzlie.
      Write a compelling, attractive sales description for a classified ad.
      
      Item Title: ${title}
      Category: ${category}
      Location: ${location}
      Target Language: ${lang === 'ar' ? 'Arabic (Syrian dialect preferred but formal is okay)' : 'English'}
      
      Keep it concise (under 100 words). Highlight potential features based on the title. 
      Use a friendly, trustworthy tone.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return lang === 'ar' ? "خطأ في توليد الوصف." : "Error generating description.";
  }
};