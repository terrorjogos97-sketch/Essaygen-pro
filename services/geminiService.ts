
import { GoogleGenAI } from "@google/genai";
import { EssayRequest } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateEssay = async (request: EssayRequest): Promise<string> => {
  try {
    const prompt = `
      Atue como um redator profissional. Escreva um(a) ${request.type} sobre o tema: "${request.topic}".
      O tom deve ser ${request.tone} e o texto deve ter aproximadamente ${request.wordCount} palavras.
      Responda em Português do Brasil com formatação Markdown clara.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
      }
    });

    return response.text || "Não foi possível gerar o texto no momento.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Erro ao gerar conteúdo. Verifique sua conexão ou API Key.");
  }
};
