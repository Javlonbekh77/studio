
'use server';
/**
 * @fileOverview A calligraphy analysis AI agent for assessing letter filling skills.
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
      "The user's drawing, where they tried to fill in a template letter, as a data URI."
    ),
  letter: z.string().describe('The letter being analyzed.'),
});
export type AnalyzeCalligraphyInput = z.infer<typeof AnalyzeCalligraphyInputSchema>;

const AnalyzeCalligraphyOutputSchema = z.object({
  score: z.number().describe('A score from 0 to 100 representing how well the user filled the template letter.'),
  feedback: z.string().describe('Constructive feedback for the user in Uzbek on how to improve their handwriting and filling skills.'),
});
export type AnalyzeCalligraphyOutput = z.infer<typeof AnalyzeCalligraphyOutputSchema>;

const prompt = ai.definePrompt({
  name: 'calligraphyAnalysisPrompt',
  input: { schema: AnalyzeCalligraphyInputSchema },
  output: { schema: AnalyzeCalligraphyOutputSchema },
  prompt: `You are an expert calligraphy teacher specializing in helping children learn to write.
  Your task is to analyze a child's attempt to fill in a letter's shape. The child was shown a light gray, thick template of the letter '{{letter}}' and was asked to fill it in completely with a black color.

  Here is the user's drawing:
  {{media url=userDrawingDataUrl}}

  This is a reference image of a perfect, 100-point score for the letter 'a': https://firebasestorage.googleapis.com/v0/b/genkit-llm-demo.appspot.com/o/100-score-example.png?alt=media&token=c19e5971-9f6b-4f73-955a-a3372c3a5160 . Use this to understand what a perfect attempt looks like.

  Analyze the user's drawing based on these primary criteria in order of importance:
  1.  **Filling Completeness & Accuracy:** How well did the user fill the shape? Is the black color completely inside the gray template area? Are there any gaps or white spots left inside the letter? Did the user color outside the lines?
  2.  **Smoothness and evenness:** Is the filling smooth and uniform, or is it patchy and scribbled? A good attempt has an even, solid fill.
  3.  **Shape Integrity:** Does the final filled shape maintain the correct overall form of the letter '{{letter}}'?

  Based on your analysis, provide a score from 0 to 100.
  - 90-100: Excellent. The template is filled perfectly, with no white spots. The color is smooth and stays completely within the lines. The final shape is perfect, like the reference image.
  - 70-89: Good. The shape is mostly filled, with only minor gaps. The color is mostly within the lines, with slight deviations.
  - 50-69: Fair. There are noticeable gaps in the filling and/or the color goes outside the lines noticeably. The fill might be a bit uneven.
  - 0-49: Needs Improvement. The filling is very incomplete, messy, and far outside the lines.

  After the score, provide short, encouraging, and constructive feedback in the Uzbek language. Focus on helping the child improve their fine motor skills for better filling.

  Example feedback (in Uzbek):
  - "Barakalla! Harfning ichini juda chiroyli, bo'sh joy qoldirmasdan va chiziqdan chiqmasdan to'ldirdingiz." (Well done! You filled the letter beautifully, leaving no gaps and staying within the lines.)
  - "Yaxshi harakat! Harfning ichida kichik bo'sh joylar qolib ketibdi, keyingi safar to'liqroq to'ldirishga harakat qiling." (Good effort! There are small empty spots left inside the letter, try to fill it more completely next time.)
  - "Qo'lingizni qaltiratmay, silliqroq to'ldirishga harakat qiling. Chegaradan chiqib ketmaslikka ko'proq e'tibor bering." (Try to fill more smoothly without shaking your hand. Pay more attention to not going outside the borders.)
  - "Yana bir bor urinib ko'ring. Harfning ichini to'liq bo'yashga va chiziqlardan chiqmaslikka harakat qiling." (Try one more time. Try to color the inside of the letter completely and not go outside the lines.)
  `,
});

export async function analyzeCalligraphy(
  input: AnalyzeCalligraphyInput
): Promise<AnalyzeCalligraphyOutput> {
  const { output } = await prompt(input);
  return output!;
}
