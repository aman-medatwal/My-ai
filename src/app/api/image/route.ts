import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API for prompt translation and image analysis
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const { prompt, image } = await req.json();

    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Google Gemini API Key is missing. Vision and Translation are required for this feature.' },
        { status: 401 }
      );
    }

    let finalPrompt = prompt;

    // Use Gemini to expand and translate the prompt, but wrap in try-catch to keep it 100% fail-proof during rate limits!
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

      // Case 1: Image-to-Image / Image Modification (with uploaded image)
      if (image && image.data && image.mimeType) {
        const descriptionPrompt = "Describe the visual details of this image very precisely in a single paragraph, focusing on the subjects, their colors, background, placement, and artistic style. Do not write any conversational intro, just the description.";
        
        const descResult = await model.generateContent([
          descriptionPrompt,
          {
            inlineData: {
              data: image.data,
              mimeType: image.mimeType
            }
          }
        ]);
        
        const imageDescription = descResult.response.text().trim();
        console.log('Gemini Original Image Description:', imageDescription);

        const mergePrompt = `
          You are an expert prompt engineer for Stable Diffusion. 
          We have a starting image described as: "${imageDescription}".
          The user wants to modify this image with this request (which might be in Hinglish, Hindi, or English): "${prompt}".
          
          Task: Create a single, highly detailed English prompt that merges the visual details of the starting image with the user's modifications. 
          
          CRITICAL: Output ONLY the final raw English prompt. Do not write anything else.
        `;

        const mergeResult = await model.generateContent(mergePrompt);
        finalPrompt = mergeResult.response.text().trim();
      } 
      // Case 2: Pure Text-to-Image
      else {
        const translatePrompt = `
          You are an expert prompt engineer for Stable Diffusion.
          The user gave this prompt (which might be in Hinglish, Hindi, or English): "${prompt}".
          
          Task: Translate this prompt into English (if it's in Hinglish or Hindi) and expand it into a beautiful, highly detailed, and descriptive English prompt suitable for a high-quality text-to-image generator.
          
          CRITICAL: Output ONLY the final raw English prompt.
        `;

        const translateResult = await model.generateContent(translatePrompt);
        finalPrompt = translateResult.response.text().trim();
      }
    } catch (geminiError) {
      console.warn('Gemini prompt translation bypassed due to quota exceeded/rate limit:', geminiError);
      // Bypassed: finalPrompt remains the user's raw input prompt which works fine!
    }

    console.log('Generated Final Prompt for Image:', finalPrompt);

    let base64Image = '';
    let usedGeminiImageModel = false;

    // Step 2: Attempt native image generation using Gemini 2.5 Flash Image ("nano banana")
    try {
      console.log('Attempting image generation using Gemini gemini-2.5-flash-image model...');
      const imageModel = genAI.getGenerativeModel({ 
        model: 'gemini-2.5-flash-image',
        generationConfig: {
          responseModalities: ['IMAGE']
        } as any
      });

      const responseStream = await imageModel.generateContent(finalPrompt);
      const candidates = responseStream.response.candidates;
      if (candidates && candidates.length > 0 && candidates[0].content?.parts) {
        for (const part of candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
            base64Image = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            usedGeminiImageModel = true;
            console.log('Successfully generated image using Gemini 2.5 Flash Image!');
            break;
          }
        }
      }
    } catch (geminiImgError) {
      console.warn('Gemini 2.5 Flash Image generation failed or not supported by key, falling back to Pollinations:', geminiImgError);
    }

    // Step 3: Fallback to Pollinations.ai (Stable Diffusion) if Gemini image model did not return data
    if (!usedGeminiImageModel) {
      console.log('Running fallback: generating image via Pollinations.ai...');
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?width=512&height=512&nologo=true&private=true`;

      const response = await fetch(imageUrl);

      if (!response.ok) {
        console.error('Pollinations Error:', response.statusText);
        return NextResponse.json(
          { error: 'Failed to generate image. Please try a different prompt.' },
          { status: response.status }
        );
      }

      // Convert the image blob to a base64 string
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      base64Image = `data:image/jpeg;base64,${buffer.toString('base64')}`;
    }

    return NextResponse.json({ result: base64Image });
  } catch (error: any) {
    console.error('Image API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during image generation.' },
      { status: 500 }
    );
  }
}
