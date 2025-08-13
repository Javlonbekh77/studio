'use server';
/**
 * @fileOverview Calligraphy analysis AI flow.
 *
 * - analyzeCalligraphy - A function that analyzes the user's calligraphy drawing.
 * - CalligraphyAnalysisInput - The input type for the analyzeCalligraphy function.
 * - CalligraphyAnalysisOutput - The return type for the analyzeCalligraphy function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const CalligraphyAnalysisInputSchema = z.object({
  userDrawing: z
    .string()
    .describe(
      "A data URI of the user's drawing. This is what the user drew."
    ),
  letter: z.string().describe('The letter the user was supposed to draw.'),
});
export type CalligraphyAnalysisInput = z.infer<
  typeof CalligraphyAnalysisInputSchema
>;

const CalligraphyAnalysisOutputSchema = z.object({
  score: z
    .number()
    .min(0)
    .max(100)
    .describe(
      'A score from 0 to 100 representing the quality of the drawing.'
    ),
  feedback: z
    .string()
    .describe(
      'Constructive feedback in Uzbek for the user to improve their drawing.'
    ),
});
export type CalligraphyAnalysisOutput = z.infer<
  typeof CalligraphyAnalysisOutputSchema
>;

export async function analyzeCalligraphy(
  input: CalligraphyAnalysisInput
): Promise<CalligraphyAnalysisOutput> {
  return calligraphyAnalysisFlow(input);
}

const calligraphyAnalysisFlow = ai.defineFlow(
  {
    name: 'calligraphyAnalysisFlow',
    inputSchema: CalligraphyAnalysisInputSchema,
    outputSchema: CalligraphyAnalysisOutputSchema,
  },
  async (input) => {
    const prompt = `You are an expert calligraphy teacher for children learning to write the Uzbek alphabet. Your task is to analyze a child's attempt to fill in a letter template.

You will be given the target letter and a data URI of the user's drawing. The user is trying to fill in the letter shape.

Analyze the user's drawing based on these criteria:
1.  **Completeness:** How much of the letter's body is filled? Are there significant empty gaps?
2.  **Accuracy/Neatness:** How well did the user stay within the lines of the letter? Was there a lot of overflow outside the letter's boundaries?
3.  **Smoothness:** Is the filling smooth and consistent, or is it scratchy and uneven?

Based on your analysis, provide a final score from 0 to 100.
- 95-100: Perfect or near-perfect. Clean, complete, and smooth. The user stayed within the lines perfectly.
- 80-94: Good attempt. Mostly filled, minor overflow, or slightly uneven.
- 50-79: Fair attempt. Significant gaps or overflow, noticeably uneven.
- 0-49: Needs a lot of practice. The letter is barely recognizable or very messy.

Then, provide short, encouraging, and constructive feedback in **Uzbek**. The feedback should be simple and easy for a child to understand.

Here is the user's data:
Letter: {{{letter}}}
User's Drawing: {{media url=userDrawing}}`;

    const { output } = await ai.generate({
      prompt: prompt,
      input: input,
      output: {
        schema: CalligraphyAnalysisOutputSchema,
      }
    });
    
    return output!;
  }
);
