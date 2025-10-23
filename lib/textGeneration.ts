/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

// FIX: Remove unused imports and simplify API usage.
import {
  GoogleGenAI,
  Part,
} from '@google/genai';
import {parseJSON} from './parse';
import {VIDEO_ANALYSIS_PROMPT} from './prompts';
import {AnalysisData} from './types';

interface GenerateTextOptions {
  modelName: string;
  prompt: string;
  videoUrl?: string;
  temperature?: number;
}

/**
 * Generate text content using the Gemini API.
 * @param options - Configuration options for the generation request.
 * @returns The raw text response from the API.
 */
export async function generateText(
  options: GenerateTextOptions,
): Promise<string> {
  const {modelName, prompt, videoUrl, temperature = 0.75} = options;

  const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

  const parts: Part[] = [{text: prompt}];

  if (videoUrl) {
    parts.push({
      fileData: {
        mimeType: 'video/mp4',
        fileUri: videoUrl,
      },
    });
  }

  try {
    // FIX: Simplified the call to generateContent to follow modern API usage patterns.
    const response = await ai.models.generateContent({
      model: modelName,
      contents: parts,
      config: {
        temperature,
      },
    });

    if (response.promptFeedback?.blockReason) {
      throw new Error(
        `Content generation failed: Prompt blocked (reason: ${response.promptFeedback.blockReason})`,
      );
    }

    return response.text;
  } catch (error) {
    console.error(
      'An error occurred during Gemini API call or response processing:',
      error,
    );
    // Re-throw the error to be handled by the calling function
    throw error;
  }
}

/**
 * Analyzes a video to extract summary, keywords, and a generated prompt.
 * @param videoUrl The URL of the YouTube video to analyze.
 * @returns A promise that resolves to an AnalysisData object.
 */
export async function analyzeVideo(videoUrl: string): Promise<AnalysisData> {
  try {
    const jsonString = await generateText({
      modelName: 'gemini-2.5-flash',
      prompt: VIDEO_ANALYSIS_PROMPT,
      videoUrl: videoUrl,
      temperature: 0.2, // Lower temperature for more deterministic analysis
    });

    // The model should return clean JSON. Parse it.
    const parsedJson = parseJSON(jsonString);

    // Basic validation of the parsed structure
    if (
      !parsedJson.summary ||
      !Array.isArray(parsedJson.keywords) ||
      !parsedJson.generated_prompt ||
      typeof parsedJson.transcript !== 'string'
    ) {
      throw new Error(
        'Analysis response from AI is missing required fields (summary, keywords, generated_prompt, transcript).',
      );
    }

    return parsedJson as AnalysisData;
  } catch (error) {
    console.error('Video analysis failed:', error);
    throw new Error(
      `Failed to analyze video. ${error instanceof Error ? error.message : ''}`,
    );
  }
}