
'use server';
/**
 * @fileOverview A calligraphy analysis AI agent.
 *
 * - analyzeCalligraphy - A function that handles the calligraphy analysis process.
 * - AnalyzeCalligraphyInput - The input type for the analyzeCalligraphy function.
 * - AnalyzeCalligraphyOutput - The return type for the analyzeCalligraphy function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const AnalyzeCalligraphyInputSchema = z.object({
  userDrawingDataUrl: z
    .string()
    .describe(
      "A data URL of the user's drawing. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  templateDataUrl: z
    .string()
    .describe(
      "A data URL of the perfect template drawing for the letter. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
    letter: z.string().describe("The letter the user is trying to draw."),
});
export type AnalyzeCalligraphyInput = z.infer<typeof AnalyzeCalligraphyInputSchema>;


const AnalyzeCalligraphyOutputSchema = z.object({
  score: z.number().describe("The final calculated score from 0 to 100."),
  coverage: z.number().describe("The calculated coverage metric (0.0 to 1.0)."),
  strokeMatch: z.number().describe("The calculated stroke match metric (0.0 to 1.0)."),
  iou: z.number().describe("The calculated Intersection-over-Union (IoU) metric (0.0 to 1.0)."),
  feedback: z.string().describe("Constructive feedback for the user based on their score and performance."),
});
export type AnalyzeCalligraphyOutput = z.infer<typeof AnalyzeCalligraphyOutputSchema>;

export async function analyzeCalligraphy(input: AnalyzeCalligraphyInput): Promise<AnalyzeCalligraphyOutput> {
  return calligraphyAnalysisFlow(input);
}

const calligraphyAnalysisPrompt = ai.definePrompt({
  name: 'calligraphyAnalysisPrompt',
  input: { schema: AnalyzeCalligraphyInputSchema },
  output: { schema: AnalyzeCalligraphyOutputSchema },
  prompt: `You are an expert calligraphy teacher AI. Your task is to analyze a user's attempt to draw a letter and provide a score and feedback.

You will be given two images:
1. The user's drawing.
2. A perfect template of the letter.

Your analysis must follow this specific algorithm:
1.  **Pre-process**: Mentally scale the user's drawing to match the bounding box of the template. Apply a slight Gaussian blur to smooth out minor imperfections in the user's drawing.
2.  **Calculate Three Metrics**:
    a.  **Coverage**: Calculate what percentage of the template's pixels are covered by the user's drawing. This measures how well the user filled the shape.
    b.  **Stroke Thickness Match**: Analyze the thickness of the user's strokes compared to the template. Determine an average match score from 0.0 to 1.0.
    c.  **Shape Similarity (IoU)**: Calculate the Intersection-over-Union. This is (Area of Overlap) / (Area of Union). This measures the overall shape and positional accuracy.
3.  **Calculate Final Score**: Use the following weighted formula to calculate the final score (from 0 to 100):
    score = (coverage * 0.5 + strokeMatch * 0.2 + IoU * 0.3) * 100
4.  **Generate Feedback**: Based on the final score, provide one of the following feedbacks:
    *   **Score >= 80**: "Barakalla! Mukammal chizdingiz!"
    *   **Score >= 60**: "Yaxshi natija! Yana bir oz mashq qilsangiz, mukammal bo'ladi."
    *   **Score < 60**: "Mashq qilishda davom eting. Harf shakliga va chiziqdan chiqmaslikka ko'proq e'tibor bering."
    
You must return all calculated metrics and the final score and feedback.

Letter: {{{letter}}}
User's Drawing: {{media url=userDrawingDataUrl}}
Template: {{media url=templateDataUrl}}
`,
});


const calligraphyAnalysisFlow = ai.defineFlow(
  {
    name: 'calligraphyAnalysisFlow',
    inputSchema: AnalyzeCalligraphyInputSchema,
    outputSchema: AnalyzeCalligraphyOutputSchema,
  },
  async (input) => {
    const { output } = await calligraphyAnalysisPrompt(input);
    if (!output) {
      throw new Error("The AI model did not return a valid analysis.");
    }
    return output;
  }
);

