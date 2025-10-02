'use server';

/**
 * @fileOverview A personalized advocate recommendation AI agent.
 *
 * - getPersonalizedAdvocateRecommendations - A function that generates personalized advocate recommendations.
 * - PersonalizedAdvocateRecommendationsInput - The input type for the getPersonalizedAdvocateRecommendations function.
 * - PersonalizedAdvocateRecommendationsOutput - The return type for the getPersonalizedAdvocateRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedAdvocateRecommendationsInputSchema = z.object({
  legalNeeds: z
    .string()
    .describe('The users specific legal needs and requirements.'),
  pastReviews: z
    .string()
    .describe('The past reviews of advocates that the user has worked with before.'),
});
export type PersonalizedAdvocateRecommendationsInput = z.infer<
  typeof PersonalizedAdvocateRecommendationsInputSchema
>;

const PersonalizedAdvocateRecommendationsOutputSchema = z.object({
  advocateRecommendations: z
    .string()
    .describe(
      'A list of personalized advocate recommendations based on the users legal needs and past reviews.'
    ),
});
export type PersonalizedAdvocateRecommendationsOutput = z.infer<
  typeof PersonalizedAdvocateRecommendationsOutputSchema
>;

export async function getPersonalizedAdvocateRecommendations(
  input: PersonalizedAdvocateRecommendationsInput
): Promise<PersonalizedAdvocateRecommendationsOutput> {
  return personalizedAdvocateRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedAdvocateRecommendationsPrompt',
  input: {schema: PersonalizedAdvocateRecommendationsInputSchema},
  output: {schema: PersonalizedAdvocateRecommendationsOutputSchema},
  prompt: `You are an AI assistant designed to provide personalized advocate recommendations based on the users legal needs and past reviews.\n\nLegal Needs: {{{legalNeeds}}}\nPast Reviews: {{{pastReviews}}}\n\nBased on the information above, provide a list of advocate recommendations that would be suitable for the user. Consider the users specific legal needs and the reviews of other users when making your recommendations.`,
});

const personalizedAdvocateRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedAdvocateRecommendationsFlow',
    inputSchema: PersonalizedAdvocateRecommendationsInputSchema,
    outputSchema: PersonalizedAdvocateRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
