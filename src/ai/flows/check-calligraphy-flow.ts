
'use server';
/**
 * @fileOverview A calligraphy checking AI agent.
 *
 * - checkCalligraphy - A function that handles the calligraphy analysis.
 * - CheckCalligraphyInput - The input type for the checkCalligraphy function.
 * - CheckCalligraphyOutput - The return type for the checkCalligraphy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CheckCalligraphyInputSchema = z.object({
  userDrawingDataUri: z
    .string()
    .describe(
      "A data URI of the user's drawing. Expected format: 'data:image/png;base64,<encoded_data>'."
    ),
  templateImageDataUri: z
    .string()
    .describe(
      "A data URI of the template character. Expected format: 'data:image/png;base64,<encoded_data>'."
    ),
});
export type CheckCalligraphyInput = z.infer<typeof CheckCalligraphyInputSchema>;

const CheckCalligraphyOutputSchema = z.object({
  score: z.number().describe('A score from 0 to 100 representing the similarity of the drawing to the template.'),
  feedback: z.string().describe('Constructive feedback for the user in Uzbek.'),
});
export type CheckCalligraphyOutput = z.infer<typeof CheckCalligraphyOutputSchema>;

export async function checkCalligraphy(input: CheckCalligraphyInput): Promise<CheckCalligraphyOutput> {
  return checkCalligraphyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'checkCalligraphyPrompt',
  input: {schema: CheckCalligraphyInputSchema},
  output: {schema: CheckCalligraphyOutputSchema},
  prompt: `You are an expert calligraphy teacher specializing in teaching children. Your task is to evaluate a child's calligraphy drawing based on a template.

You will be given two images:
1. The template image of the letter or word.
2. The user's drawing of that letter or word.

Your goal is to provide a score from 0 to 100 and give short, encouraging, and constructive feedback in the UZBEK language.

- Score calculation:
  - 95-100: Perfect or near-perfect. Excellent work.
  - 85-94: Very good. Minor imperfections.
  - 70-84: Good. The basic shape is correct but needs more practice on proportions or smoothness.
  - 50-69: Average. Recognizable, but with significant errors in shape, stroke, or proportions.
  - 0-49: Needs a lot of improvement. The letter is misshapen or incorrect.

- Feedback guidelines (MUST be in Uzbek):
  - If score >= 90: "Barakalla! Mukammal o'xshashlik!" or "Ajoyib! Juda chiroyli chiqdi!".
  - If score >= 70: "Yaxshi natija! Harfning umumiy shakli to'g'ri." or "Yaxshi! Kichik xatolarni to'g'rilasak, yanada chiroyli bo'ladi.".
  - If score >= 50: "Yomon emas! Harfning umumiy shakliga va o'lchamiga ko'proq e'tibor bering."
  - If score < 50: "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring." or "Harfni qaytadan chizib ko'ring, namunaga diqqat bilan qarang."

Compare the user's drawing with the template.

User's Drawing: {{media url=userDrawingDataUri}}
Template: {{media url=templateImageDataUri}}`,
});

const checkCalligraphyFlow = ai.defineFlow(
  {
    name: 'checkCalligraphyFlow',
    inputSchema: CheckCalligraphyInputSchema,
    outputSchema: CheckCalligraphyOutputSchema,
  },
  async input => {
    // Ensure there is something drawn by the user.
    if (input.userDrawingDataUri === 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=') {
        return {
            score: 0,
            feedback: "Iltimos, tekshirishdan oldin biror narsa chizing."
        }
    }
    const {output} = await prompt(input);
    return output!;
  }
);
