
import { GoogleGenAI, Modality } from "@google/genai";
import type { GenerationResult, StyleImage } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
const NUMBER_OF_IMAGES_TO_GENERATE = 3;

// Helper to parse a data URL and return a generative part
const dataUrlToGenerativePart = (dataUrl: string) => {
  const [header, data] = dataUrl.split(',');
  if (!header || !data) {
    throw new Error('Invalid data URL format.');
  }
  const mimeTypeMatch = header.match(/:(.*?);/);
  if (!mimeTypeMatch || !mimeTypeMatch[1]) {
    throw new Error('Could not extract mime type from data URL.');
  }
  const mimeType = mimeTypeMatch[1];

  return {
    inlineData: { data, mimeType },
  };
};


export const generateStyledImage = async (
  babyImageBase64: string,
  babyImageMimeType: string,
  styleImages: StyleImage[],
  concept: string
): Promise<GenerationResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
  }
  if (!styleImages || styleImages.length === 0) {
      throw new Error("At least one style reference image is required.");
  }
  
  try {
    const babyImagePart = {
      inlineData: {
        data: babyImageBase64,
        mimeType: babyImageMimeType,
      },
    };

    const styleImageParts = styleImages.map(style => dataUrlToGenerativePart(style.url));
    
    const basePrompt = `
      INSTRUCTIONS:
      1. Analyze the first image (the user's baby).
      2. CRITICAL: Preserve the baby's face, hands, feet, and all visible body parts from the original photo with the highest possible fidelity. Do not alter or replace the baby's features.
      3. Analyze the following set of images which represent my signature photography style (style references). Pay close attention to the poses, lighting, color palette, props, and overall artistic mood.
      4. Create a new, unique image that places the baby from the first image into a new scene.
      5. The artistic style of the new image MUST strictly match my signature style from the reference images.
      6. The pose of the baby in the new image should be inspired by the poses in my reference photos.
      7. The theme of the new scene must be: "${concept}".
      8. The final output must be a photorealistic, high-quality photograph suitable for a professional newborn photographer's portfolio. Do not include any text or watermarks.
    `;

    const generatedImages: string[] = [];
    let generatedText: string | null = null;
    
    for (let i = 0; i < NUMBER_OF_IMAGES_TO_GENERATE; i++) {
        const textPart = {
            text: `${basePrompt}\n\nGenerate variation #${i + 1}. Create a slightly different composition or pose inspired by the references.`,
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [babyImagePart, ...styleImageParts, textPart],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        let imageFound = false;
        if (response.candidates && response.candidates[0].content.parts) {
          for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
              generatedImages.push(part.inlineData.data);
              imageFound = true;
            } else if (part.text && !generatedText) { // Store first text response
              generatedText = part.text;
            }
          }
        }
        if (!imageFound && i === 0) { // If first attempt fails, stop
             if (!generatedText) {
                throw new Error("API returned an empty response. Please try again.");
             }
             // If we got text, it might be an explanation of failure.
             return { images: [], text: generatedText };
        }
    }
    
    return { images: generatedImages, text: generatedText };

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate images. Please check your prompt or try again later.");
  }
};
