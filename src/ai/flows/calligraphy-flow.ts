
'use server';
/**
 * @fileOverview A calligraphy analysis AI agent.
 *
 * - analyzeCalligraphy - A function that handles the calligraphy analysis process.
 * - CalligraphyAnalysisInput - The input type for the analyzeCalligraphy function.
 * - CalligraphyAnalysisOutput - The return type for the analyzeCalligraphy function.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CalligraphyAnalysisInputSchema = z.object({
  userDrawing: z
    .string()
    .describe(
      "A Data URI of the user's drawing. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  letter: z.string().describe('The letter the user was asked to draw.'),
});
type CalligraphyAnalysisInput = z.infer<typeof CalligraphyAnalysisInputSchema>;

const CalligraphyAnalysisOutputSchema = z.object({
  score: z
    .number()
    .describe(
      'A score from 0 to 100 evaluating the calligraphy. 100 is perfect. The score should reflect accuracy, neatness, and completeness.'
    ),
  feedback: z
    .string()
    .describe(
      'Constructive, encouraging feedback in Uzbek about the drawing. Mention specific areas for improvement like line quality, shape accuracy, or completeness.'
    ),
});
type CalligraphyAnalysisOutput = z.infer<
  typeof CalligraphyAnalysisOutputSchema
>;

export async function analyzeCalligraphy(
  input: CalligraphyAnalysisInput
): Promise<CalligraphyAnalysisOutput> {
  return analyzeCalligraphyFlow(input);
}

const calligraphyPrompt = ai.definePrompt({
  name: 'calligraphyPrompt',
  input: { schema: CalligraphyAnalysisInputSchema },
  output: { schema: CalligraphyAnalysisOutputSchema },
  prompt: `You are an expert calligraphy teacher specializing in Uzbek script. Your task is to evaluate a student's attempt to draw a letter.

You will be given an image of the user's drawing and the target letter.

Your goal is to provide a fair score from 0-100 and constructive feedback in Uzbek.

Evaluation Criteria:
1.  **Shape Accuracy:** How closely does the drawing match the ideal shape of the letter '{{{letter}}}'?
2.  **Completeness:** Did the user draw the entire letter? Are there any missing parts?
3.  **Line Quality & Neatness:** Are the lines smooth or shaky? Did the user stay within the general boundaries of the letter shape?

Based on these criteria, provide a final score and helpful, encouraging feedback in Uzbek.

User's Drawing:
{{media url=userDrawing}}
`,
});

const analyzeCalligraphyFlow = ai.defineFlow(
  {
    name: 'analyzeCalligraphyFlow',
    inputSchema: CalligraphyAnalysisInputSchema,
    outputSchema: CalligraphyAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await calligraphyPrompt(input);
    if (!output) {
      throw new Error('The AI model did not return a valid analysis.');
    }
    return output;
  }
);
