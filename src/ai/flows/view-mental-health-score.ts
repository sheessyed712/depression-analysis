'use server';
/**
 * @fileOverview Fetches and processes the mental health score and explanation for a given user from a pre-existing analysis.
 *
 * - viewMentalHealthScore - A function to retrieve and format the mental health score, category, and explanation.
 * - MentalHealthScoreInput - The input type for the viewMentalHealthScore function, requiring userId and postId.
 * - MentalHealthScoreOutput - The return type for the viewMentalHealthScore function, containing the score, category, explanation, and a recommendation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MentalHealthScoreInputSchema = z.object({
  userId: z.string().describe('The ID of the user.'),
  postId: z.string().describe('The ID of the post to analyze.'),
});
export type MentalHealthScoreInput = z.infer<typeof MentalHealthScoreInputSchema>;

const MentalHealthScoreOutputSchema = z.object({
  score: z.number().describe('The mental health score (0-100).'),
  category: z.string().describe('The mental health category (None/Mild/Moderate/Severe).'),
  explanation: z.string().describe('The AI-generated explanation of the score.'),
  recommendation: z.string().optional().describe('A recommendation based on the score.'),
});
export type MentalHealthScoreOutput = z.infer<typeof MentalHealthScoreOutputSchema>;

export async function viewMentalHealthScore(input: MentalHealthScoreInput): Promise<MentalHealthScoreOutput> {
  return viewMentalHealthScoreFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mentalHealthScorePrompt',
  input: {schema: MentalHealthScoreInputSchema},
  output: {schema: MentalHealthScoreOutputSchema},
  prompt: `You are an AI assistant designed to present a user\'s mental health analysis.

  Given the analysis data, return the score, category, explanation, and recommendation in a JSON format.
  Score: {{{score}}}
  Category: {{{category}}}
  Explanation: {{{explanation}}}
  Recommendation: {{{recommendation}}}
  `,
});

const viewMentalHealthScoreFlow = ai.defineFlow(
  {
    name: 'viewMentalHealthScoreFlow',
    inputSchema: MentalHealthScoreInputSchema,
    outputSchema: MentalHealthScoreOutputSchema,
  },
  async input => {
    // Placeholder implementation - replace with actual data retrieval and processing
    // Simulate fetching the analysis result from a database or service
    // In a real implementation, you would fetch the data based on userId and postId
    const {output} = await prompt(input);
    return output!;
  }
);
