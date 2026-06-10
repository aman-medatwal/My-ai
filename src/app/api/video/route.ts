import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import connectToDatabase from '@/lib/mongoose';
import Video from '@/models/Video';
import crypto from 'crypto';

// Initialize Gemini API for prompt translation
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    console.log('Original user prompt:', prompt);

    let finalPrompt = prompt;

    // Step 1: Translate and Enhance the prompt using Gemini
    if (process.env.GOOGLE_GEMINI_API_KEY) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        
        const translatePrompt = `
          You are an expert AI video prompt engineer. 
          The user has provided a prompt for generating a video. It might be in English, Hindi, or Hinglish.
          Your task:
          1. Translate it to pure English.
          2. IF the user provided a highly detailed prompt (e.g. mentioning camera angles, specific cars, lighting, volumetric fog), KEEP ALL THOSE DETAILS EXACTLY AS THEY ARE. Do not summarize or simplify them.
          3. IF the user provided a very short, simple prompt (e.g. "make a racing video"), expand it into a detailed, highly descriptive cinematic prompt (e.g. "A high-quality cinematic shot of cars racing on a track, dynamic motion, 4k, photorealistic").
          
          User prompt: "${prompt}"
          
          CRITICAL: Output ONLY the final enhanced English prompt. No intro, no quotes, no extra text.
        `;

        const translateResult = await model.generateContent(translatePrompt);
        finalPrompt = translateResult.response.text().trim();
        console.log('Enhanced prompt for AI Video Generator:', finalPrompt);
      } catch (geminiError) {
        console.warn('Gemini translation failed, using original prompt:', geminiError);
      }
    }

    // Connect to DB and Create Job Record
    let jobId = crypto.randomUUID();
    try {
      await connectToDatabase();
      await Video.create({
        prompt: finalPrompt,
        jobId,
        status: 'pending'
      });
    } catch (dbErr) {
      console.error("MongoDB Connection/Insert Failed. Ensure MONGODB_URI is set in .env.local", dbErr);
      // We will still proceed without DB if it fails so the user doesn't get completely blocked
      // while testing locally without MongoDB.
    }

    // Step 2: Push Job to the internal Custom Server Queue (server.js)
    console.log('Delegating video generation to background job queue...');
    try {
      const queueUrl = 'http://localhost:' + (process.env.PORT || 3000) + '/_internal/add_job';
      await fetch(queueUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ jobId, prompt: finalPrompt })
      });
    } catch (err) {
      console.error('Failed to dispatch job to custom server queue:', err);
      throw new Error('Could not start background job. Ensure you are running "node server.js".');
    }

    // Return the Job ID immediately so the frontend can listen to WebSockets
    return NextResponse.json({ 
      success: true,
      jobId, 
      message: 'Video generation started in the background. Please wait.' 
    });

  } catch (error: any) {
    console.error('Video API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during video generation.' },
      { status: 500 }
    );
  }
}
