'use server';

/**
 * @fileOverview Analyzes user-provided content (text, audio, image, or video) for indicators of mental health status.
 *
 * - analyzeUserContent - A function that handles the content analysis process.
 * - AnalyzeUserContentInput - The input type for the analyzeUserContent function.
 * - AnalyzeUserContentOutput - The return type for the analyzeUserContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserContentInputSchema = z.object({
  contentType: z.enum(['text', 'audio', 'image', 'video']).describe('The type of the content being analyzed.'),
  content: z.string().describe('The user-provided content (text, audio data URI, image data URI, or video data URI). For data URIs, ensure they include a MIME type and use Base64 encoding.'),
});
export type AnalyzeUserContentInput = z.infer<typeof AnalyzeUserContentInputSchema>;

const AnalyzeUserContentOutputSchema = z.object({
  score: z.number().describe('A mental health score between 0 and 100.'),
  category: z.enum(['None', 'Mild', 'Moderate', 'Severe']).describe('The category of mental health based on the score.'),
  confidence: z.number().describe('The confidence level of the analysis, between 0 and 1.'),
  explanation: z.string().describe('An explanation of the analysis results.'),
  recommendation: z.string().describe('A recommendation based on the analysis results.'),
});
export type AnalyzeUserContentOutput = z.infer<typeof AnalyzeUserContentOutputSchema>;

export async function analyzeUserContent(input: AnalyzeUserContentInput): Promise<AnalyzeUserContentOutput> {
  return analyzeUserContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeUserContentPrompt',
  input: {schema: AnalyzeUserContentInputSchema},
  output: {schema: AnalyzeUserContentOutputSchema},
  prompt: `You are a clinical research assistant AI. Analyze the following user content to detect signs of depression or mental distress. Return a JSON with the following keys: score (a number between 0-100), category (one of None, Mild, Moderate, or Severe), confidence (a number between 0 and 1), explanation (a short explanation of the analysis), and recommendation (a recommendation based on the analysis). Content type: {{{contentType}}} Content: {{#ifEquals contentType \"text\"}}{{{content}}}{{#else}}{{{media url=content}}}{{/ifEquals}}`,
  templateHelpers: {
    ifEquals: function (arg1: any, arg2: any, options: any) {
      // @ts-ignore
      return arg1 == arg2 ? options.fn(this) : options.inverse(this);
    },
  },
});

const analyzeUserContentFlow = ai.defineFlow(
  {
    name: 'analyzeUserContentFlow',
    inputSchema: AnalyzeUserContentInputSchema,
    outputSchema: AnalyzeUserContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
