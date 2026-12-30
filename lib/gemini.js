import { GoogleGenAI } from "@google/genai";

const apiKey =
  process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

const genAI = new GoogleGenAI({ apiKey });

export async function generateGeminiText(input) {
  if (!apiKey) {
    throw new Error(
      "Missing Gemini API key. Set GEMINI_API_KEY (or GOOGLE_GENERATIVE_AI_API_KEY) in .env."
    );
  }

  const response = await genAI.interactions.create({
    model: "gemini-helium",
    input,
    store: false,
  });

  const text = response.output_text?.trim();
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}
