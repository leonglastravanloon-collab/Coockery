import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface GeneratedRecipe {
  title: string;
  ingredients: string[];
  instructions: string[];
  tags: string[];
}

export async function generateRecipe(input: string): Promise<GeneratedRecipe> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are a professional chef. Create a creative and delicious recipe based on these ingredients or theme: ${input}. Be precise with measurements.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          ingredients: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          instructions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "ingredients", "instructions", "tags"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate recipe content");
  }

  try {
    return JSON.parse(response.text) as GeneratedRecipe;
  } catch (e) {
    console.error("Failed to parse recipe JSON", response.text);
    throw new Error("Invalid recipe format returned from AI");
  }
}
