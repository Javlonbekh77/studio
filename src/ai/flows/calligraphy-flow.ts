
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
  score: z.number().describe('A score from 0 to 100 representing how well the user traced the template letter.'),
  feedback: z.string().describe('Constructive feedback for the user in Uzbek on how to improve their handwriting.'),
});
export type AnalyzeCalligraphyOutput = z.infer<typeof AnalyzeCalligraphyOutputSchema>;

const prompt = ai.definePrompt({
  name: 'calligraphyAnalysisPrompt',
  input: { schema: AnalyzeCalligraphyInputSchema },
  output: { schema: AnalyzeCalligraphyOutputSchema },
  prompt: `You are an expert calligraphy teacher specializing in helping children learn to write Uzbek cursive.
  Your task is to analyze a child's attempt to trace a letter. The child was shown a dotted-line template of the letter '{{letter}}' and asked to trace over it.

  Here is the user's drawing:
  {{media url=userDrawingDataUrl}}

  Analyze the user's tracing based on these primary criteria:
  1.  **Accuracy:** How closely did the user's stroke follow the path of the template? Did they deviate significantly from the intended line?
  2.  **Smoothness and Fluency:** Is the stroke smooth and continuous, or is it shaky and hesitant? A good stroke is drawn with confidence.
  3.  **Shape Integrity:** Does the final drawing maintain the correct overall shape, proportions, and curves of the letter '{{letter}}'?

  Based on your analysis, provide a score from 0 to 100.
  - 90-100: Excellent. The tracing is very accurate, smooth, and perfectly follows the template's path.
  - 70-89: Good. The tracing is mostly accurate with minor deviations. The line is steady.
  - 50-69: Fair. There are noticeable deviations from the path, and the line may be a bit shaky. The overall shape is recognizable.
  - 0-49: Needs Improvement. The tracing is inaccurate, very shaky, and does not follow the shape of the letter.

  After the score, provide short, encouraging, and constructive feedback in the Uzbek language. Focus on helping the child improve their fine motor skills for better tracing.

  Example feedback (in Uzbek):
  - "Ajoyib! Chiziqlar ustidan juda aniq va silliq chizdingiz." (Excellent! You drew very accurately and smoothly over the lines.)
  - "Yaxshi urinish! Chiziqdan tashqariga chiqmaslikka harakat qiling." (Good try! Try not to go outside the line.)
  - "Qo'lingizni qaltiratmay, silliqroq chizishga harakat qiling. Yana bir oz mashq qilsangiz, mukammal bo'ladi!" (Try to draw more smoothly without shaking your hand. With a little more practice, it will be perfect!)
  - "Yana bir bor urinib ko'ring. Harfning chiziqlari ustidan to'g'ri yurgizishga ko'proq e'tibor bering." (Try one more time. Pay more attention to tracing correctly over the letter's lines.)
  `,
});

export async function analyzeCalligraphy(
  input: AnalyzeCalligraphyInput
): Promise<AnalyzeCalligraphyOutput> {
  const { output } = await prompt(input);
  return output!;
}
