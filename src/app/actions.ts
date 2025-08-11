'use server';

import { analyzeDrawingSimilarity } from '@/ai/flows/analyze-drawing-similarity';
import { z } from 'zod';

const inputSchema = z.object({
  drawingDataUri: z.string().refine(d => d.startsWith('data:image/'), {
    message: 'Drawing data must be a valid image data URI.'
  }),
  templateDataUri: z.string().refine(d => d.startsWith('data:image/'), {
    message: 'Template data must be a valid image data URI.'
  }),
});

export async function getSimilarityScore(input: {
  drawingDataUri: string;
  templateDataUri: string;
}) {
  try {
    const validatedInput = inputSchema.parse(input);
    const result = await analyzeDrawingSimilarity(validatedInput);

    if (typeof result.similarityScore !== 'number') {
        throw new Error('AI did not return a valid score.');
    }

    return { score: result.similarityScore, error: null };
  } catch (e) {
    console.error('Error in getSimilarityScore action:', e);
    if (e instanceof z.ZodError) {
      return { score: null, error: 'Invalid input provided to the server.' };
    }
    return { score: null, error: 'Failed to analyze similarity. The AI model may be overloaded. Please try again later.' };
  }
}
