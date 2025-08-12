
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
  letter: z.string().describe('The letter being analyzed.'),
});
export type AnalyzeCalligraphyInput = z.infer<typeof AnalyzeCalligraphyInputSchema>;

const AnalyzeCalligraphyOutputSchema = z.object({
  score: z.number().describe('A score from 0 to 100 representing the similarity of the user\'s drawing to the template.'),
  feedback: z.string().describe('Constructive feedback for the user in Uzbek on how to improve their calligraphy.'),
});
export type AnalyzeCalligraphyOutput = z.infer<typeof AnalyzeCalligraphyOutputSchema>;

const prompt = ai.definePrompt({
  name: 'calligraphyAnalysisPrompt',
  input: { schema: AnalyzeCalligraphyInputSchema },
  output: { schema: AnalyzeCalligraphyOutputSchema },
  prompt: `You are a calligraphy expert specializing in teaching Uzbek cursive handwriting.
  Your task is to analyze a user's attempt to write a letter by filling in its shape. The user was shown a template of the letter '{{letter}}' which they were supposed to fill in. Your main focus is to evaluate how well the user filled the body (the thickness) of the letter, not just how well they traced an outline.

  Here is the user's drawing:
  {{media url=userDrawingDataUrl}}

  Analyze the user's drawing by focusing on these aspects:
  1.  **Fill Quality:** How smoothly and completely did the user fill in the letter's body? Are there gaps, or did they go outside the intended shape? The fill should be consistent and even.
  2.  **Shape and Form:** Does the user's filled letter maintain the correct overall shape, proportions, and curves of the standard Uzbek cursive form of '{{letter}}'?
  3.  **Steadiness:** Are the edges of the filled shape smooth or shaky?

  Based on your analysis, provide a score from 0 to 100.
  - 90-100: Excellent. The letter body is filled smoothly, evenly, and has a perfect shape.
  - 70-89: Good. The fill is mostly consistent, with minor imperfections in shape or evenness.
  - 50-69: Fair. There are noticeable gaps, shakiness, or the shape is somewhat distorted.
  - 0-49: Needs improvement. The letter is poorly filled, very messy, or the shape is hard to recognize.

  After the score, provide short, encouraging, and constructive feedback in the Uzbek language. The feedback should focus on achieving a smoother and more consistent fill.

  Example feedback (in Uzbek):
  - "Ajoyib! Harfning ichi juda silliq va tekis to'ldirilgan." (Excellent! The inside of the letter is filled very smoothly and evenly.)
  - "Yaxshi urinish! Harf 'gavdasini' bir tekisda to'ldirishga harakat qiling, bo'sh joylar qolmasin." (Good try! Try to fill the letter's 'body' evenly, leaving no gaps.)
  - "Harfning chetlaridan chiqib ketmaslikka e'tibor bering. Silliqroq chizishga harakat qiling." (Pay attention not to go outside the letter's borders. Try to draw more smoothly.)
  - "Yana bir bor urinib ko'ring. Harfning butun tanasini to'ldirishga ko'proq e'tibor bering." (Try one more time. Pay more attention to filling the entire body of the letter.)
  `,
});

export async function analyzeCalligraphy(
  input: AnalyzeCalligraphyInput
): Promise<AnalyzeCalligraphyOutput> {
  const { output } = await prompt(input);
  return output!;
}
