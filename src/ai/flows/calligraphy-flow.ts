'use server';
/**
 * @fileOverview A calligraphy analysis AI agent.
 *
 * - analyzeCalligraphy - A function that handles the calligraphy analysis process.
 * - CalligraphyAnalysisInput - The input type for the analyzeCalligraphy function.
 * - CalligraphyAnalysisOutput - The return type for the analyzeCalligraphy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const CalligraphyAnalysisInputSchema = z.object({
  userDrawingDataUrl: z
    .string()
    .describe(
      "The user's drawing of the letter as a data URI. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  templateDataUrl: z
    .string()
    .describe(
      "The template image of the letter as a data URI. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  letter: z.string().describe("The letter the user was asked to draw."),
});
export type CalligraphyAnalysisInput = z.infer<typeof CalligraphyAnalysisInputSchema>;

const CalligraphyAnalysisOutputSchema = z.object({
  score: z.number().min(0).max(100).describe("A score from 0 to 100 representing the accuracy of the user's drawing."),
  feedback: z.string().describe("Constructive feedback in Uzbek for the user on how to improve their calligraphy for this specific letter. The feedback should be encouraging and helpful."),
});
export type CalligraphyAnalysisOutput = z.infer<typeof CalligraphyAnalysisOutputSchema>;

export async function analyzeCalligraphy(input: CalligraphyAnalysisInput): Promise<CalligraphyAnalysisOutput> {
  return calligraphyAnalysisFlow(input);
}

const calligraphyAnalysisPrompt = ai.definePrompt({
  name: 'calligraphyAnalysisPrompt',
  input: { schema: CalligraphyAnalysisInputSchema },
  output: { schema: CalligraphyAnalysisOutputSchema },
  prompt: `You are an expert calligraphy teacher specializing in the Uzbek alphabet. Your task is to analyze a user's attempt to draw a letter and provide a score and constructive feedback in the UZBEK language.

Letter to draw: {{{letter}}}

Here is the template for the letter:
{{media url=templateDataUrl}}

Here is the user's drawing:
{{media url=userDrawingDataUrl}}

Please analyze the user's drawing in comparison to the template. Consider the following aspects:
1.  **Stroke accuracy:** Did the user follow the correct path and direction for the strokes?
2.  **Proportions:** Is the height, width, and overall shape of the letter correct?
3.  **Line quality:** Is the line steady and confident, or shaky?
4.  **Completeness:** Did the user draw all parts of the letter?

Based on your analysis, provide a score from 0 (very poor) to 100 (perfect).
Then, provide clear, concise, and encouraging feedback in Uzbek. The feedback should highlight what the user did well and what they can improve. Be specific. For example, instead of "Your lines are bad," say "Harfning yuqori qismini sal kengroq chizishga harakat qiling."

Generate only the JSON output with the score and feedback.`,
});


const calligraphyAnalysisFlow = ai.defineFlow(
  {
    name: 'calligraphyAnalysisFlow',
    inputSchema: CalligraphyAnalysisInputSchema,
    outputSchema: CalligraphyAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await calligraphyAnalysisPrompt(input);
    if (!output) {
      throw new Error("The AI model did not return a valid analysis.");
    }
    return output;
  }
);
