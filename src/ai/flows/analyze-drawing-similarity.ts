'use server';

/**
 * @fileOverview A flow that analyzes the similarity between a user's drawing and a template image.
 *
 * - analyzeDrawingSimilarity - A function that handles the similarity analysis process.
 * - AnalyzeDrawingSimilarityInput - The input type for the analyzeDrawingSimilarity function.
 * - AnalyzeDrawingSimilarityOutput - The return type for the analyzeDrawingSimilarity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeDrawingSimilarityInputSchema = z.object({
  drawingDataUri: z
    .string()
    .describe(
      "The user's drawing as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  templateDataUri: z
    .string()
    .describe(
      'The template image as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type AnalyzeDrawingSimilarityInput = z.infer<typeof AnalyzeDrawingSimilarityInputSchema>;

const AnalyzeDrawingSimilarityOutputSchema = z.object({
  similarityScore: z
    .number()
    .describe('The similarity score between the drawing and the template, as a percentage (0-100).'),
});
export type AnalyzeDrawingSimilarityOutput = z.infer<typeof AnalyzeDrawingSimilarityOutputSchema>;

export async function analyzeDrawingSimilarity(
  input: AnalyzeDrawingSimilarityInput
): Promise<AnalyzeDrawingSimilarityOutput> {
  return analyzeDrawingSimilarityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeDrawingSimilarityPrompt',
  input: {schema: AnalyzeDrawingSimilarityInputSchema},
  output: {schema: AnalyzeDrawingSimilarityOutputSchema},
  prompt: `You are an AI expert in image analysis. Your task is to compare a user's drawing with a template image and provide a similarity score as a percentage.

  Here is the user's drawing:
  {{media url=drawingDataUri}}

  Here is the template image:
  {{media url=templateDataUri}}

  Analyze the drawing and the template, considering factors such as shape, proportions, and overall accuracy.
  Provide a similarity score (0-100) indicating how well the drawing matches the template.
  Ensure that the similarityScore is a number between 0 and 100.
  Return ONLY a JSON object conforming to the AnalyzeDrawingSimilarityOutputSchema schema, which contains a single field similarityScore.`,
});

const analyzeDrawingSimilarityFlow = ai.defineFlow(
  {
    name: 'analyzeDrawingSimilarityFlow',
    inputSchema: AnalyzeDrawingSimilarityInputSchema,
    outputSchema: AnalyzeDrawingSimilarityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
