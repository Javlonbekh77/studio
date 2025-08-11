'use server';
/**
 * @fileOverview A calligraphy analysis AI agent.
 *
 * - analyzeCalligraphy - A function that handles the calligraphy analysis process.
 * - AnalyzeCalligraphyInput - The input type for the analyzeCalligraphy function.
 * - AnalyzeCalligraphyOutput - The return type for the analyzeCalligraphy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const AnalyzeCalligraphyInputSchema = z.object({
  userDrawingDataUrl: z
    .string()
    .describe(
      "The user's drawing of a letter, as a data URI."
    ),
   templateDataUrl: z
    .string()
    .describe(
      "The template image of the letter, as a data URI."
    ),
  letter: z.string().describe('The letter being analyzed.'),
});
export type AnalyzeCalligraphyInput = z.infer<typeof AnalyzeCalligraphyInputSchema>;

const AnalyzeCalligraphyOutputSchema = z.object({
  score: z.number().describe('A score from 0 to 100 representing the similarity of the user\'s drawing to the template.'),
  feedback: z.string().describe('Constructive feedback for the user in Uzbek on how to improve their calligraphy.'),
});
export type AnalyzeCalligraphyOutput = z.infer<typeof AnalyzeCalligraphyOutputSchema>;


const analyzeCalligraphyFlow = ai.defineFlow(
  {
    name: 'analyzeCalligraphyFlow',
    inputSchema: AnalyzeCalligraphyInputSchema,
    outputSchema: AnalyzeCalligraphyOutputSchema,
  },
  async (input) => {
    const prompt = ai.definePrompt({
      name: 'calligraphyAnalysisPrompt',
      input: { schema: AnalyzeCalligraphyInputSchema },
      output: { schema: AnalyzeCalligraphyOutputSchema },
      prompt: `You are a calligraphy expert specializing in teaching Uzbek cursive handwriting.
      Your task is to analyze a user's attempt to draw a letter and provide a score and constructive feedback.
      The user was shown a template of the letter '{{letter}}' and they tried to draw it.

      Here is the template image:
      {{media url=templateDataUrl}}

      Here is the user's drawing:
      {{media url=userDrawingDataUrl}}

      Analyze the user's drawing by comparing it to the template. Consider the following aspects:
      1.  **Shape and Form:** Does the user's letter have the correct shape, proportions, and curves?
      2.  **Stroke quality:** Are the lines smooth or shaky? Is the thickness consistent?
      3.  **Alignment:** Is the letter correctly positioned on the baseline?

      Based on your analysis, provide a score from 0 to 100.
      - 90-100: Excellent, almost perfect.
      - 70-89: Good, but with some minor mistakes.
      - 50-69: Fair, there are noticeable errors in shape or stroke.
      - 0-49: Needs improvement, the letter is hard to recognize or significantly flawed.

      After the score, provide short, encouraging, and constructive feedback in the Uzbek language. The feedback should point out one or two key areas for improvement.

      Example feedback (in Uzbek):
      - "Ajoyib! Harf shakli deyarli mukammal." (Excellent! The letter shape is almost perfect.)
      - "Yaxshi urinish! Chiziqlarni silliqroq chizishga harakat qiling." (Good try! Try to draw smoother lines.)
      - "Harfning balandligiga e'tibor bering, u pastki chiziqqa tegishi kerak." (Pay attention to the height of the letter, it should touch the baseline.)
      - "Yana bir bor urinib ko'ring. Harfning umumiy shakliga ko'proq e'tibor bering." (Try one more time. Pay more attention to the overall shape of the letter.)
      `,
    });
    
    const { output } = await prompt(input);
    return output!;
  }
);

export async function analyzeCalligraphy(
  input: AnalyzeCalligraphyInput
): Promise<AnalyzeCalligraphyOutput> {
  return await analyzeCalligraphyFlow(input);
}
