
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getBossComplaint(level: number): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are Tuk Francis, a grumpy but funny office boss. You are annoyed that your employees are poking you. 
      Write a short, funny one-sentence complaint for Level ${level} about working conditions or "unprofessional behavior". 
      Keep it under 15 words.`,
      config: {
        temperature: 0.9,
      }
    });
    return response.text?.trim() || "Get back to work! Why are you clicking me?";
  } catch (error) {
    return "This is highly unprofessional!";
  }
}

export async function getWailMessage(): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Tuk Francis (the boss) just got hit! Write a very short, funny "ouch" or "wail" sound effect as text. e.g., "Ouch! My bonus!", "WAAAAA!", "NOT THE TIE!"`,
      config: {
        temperature: 1.0,
      }
    });
    return response.text?.trim() || "OUCH! MY BACK!";
  } catch (error) {
    return "OUCH!";
  }
}
