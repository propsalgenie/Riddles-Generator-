import { GoogleGenAI, Type } from "@google/genai";
import type { Riddle } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const riddleSchema = {
  type: Type.OBJECT,
  properties: {
    riddle: {
      type: Type.STRING,
      description: "The riddle text in Urdu script.",
    },
    answer: {
      type: Type.STRING,
      description: "The answer to the riddle in Urdu script.",
    },
    options: {
        type: Type.ARRAY,
        description: "An array of 3 incorrect, but plausible, options for the riddle in Urdu script.",
        items: {
            type: Type.STRING
        }
    }
  },
  required: ["riddle", "answer", "options"],
};

export const generateRiddle = async (category: string): Promise<Riddle> => {
  const categoryPrompt = category.toLowerCase() === 'random'
    ? 'riddle'
    : `riddle with a ${category} theme`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a single, unique, and very difficult, tricky, and challenging ${categoryPrompt} in the Urdu language (using Urdu/Nastaliq script). It should require deep thought and the answer should not be obvious. The riddle must fit the theme. Provide the riddle, the correct answer, and three plausible but incorrect options, all in Urdu script. Output MUST be in the specified JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: riddleSchema,
        temperature: 0.9,
      },
    });

    const jsonString = response.text.trim();
    const parsedJson = JSON.parse(jsonString);

    if (parsedJson.riddle && parsedJson.answer && Array.isArray(parsedJson.options) && parsedJson.options.length > 0) {
      return parsedJson as Riddle;
    } else {
      throw new Error("Invalid response format from AI.");
    }

  } catch (error) {
    console.error("Error generating riddle:", error);
    throw new Error("Failed to generate a riddle. Please try again later.");
  }
};