import "server-only";
import { GoogleGenAI, Modality } from "@google/genai";

const PROMPT = `Turn this image into a printable coloring book page for a young child.
Keep the same character, pose, and proportions.
Use clean, bold black outlines on a pure white background.
No color, no gray, no shading, no gradients, no textures.
Leave large open white areas so they are easy to color in.
Do not add any text, borders, or background scenery.
Center the character on the page.`;

export async function generateColoringPage(imageUrl: string): Promise<Buffer> {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_IMAGE_MODEL;

  if (!apiKey || !model) {
    throw new Error("Missing GEMINI_API_KEY or GEMINI_IMAGE_MODEL");
  }

  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error(`Couldn't download artwork: ${imageResponse.status}`);
  }
  const imageBase64 = Buffer.from(await imageResponse.arrayBuffer()).toString("base64");

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model,
    contents: [
      { text: PROMPT },
      { inlineData: { mimeType: "image/png", data: imageBase64 } },
    ],
    config: {
      responseModalities: [Modality.TEXT, Modality.IMAGE],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find((part) => part.inlineData?.data);

  if (!imagePart?.inlineData?.data) {
    throw new Error("Gemini did not return an image");
  }

  return Buffer.from(imagePart.inlineData.data, "base64");
}