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
  availableAdvocates: z
    .string()
    .describe(
      'A list of all available advocates on the platform. The model should only recommend advocates from this list.'
    ),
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
  prompt: `You are an AI assistant designed to provide personalized advocate recommendations. Your recommendations MUST be based *only* on the list of available advocates provided below. Do not invent advocates or details.

Here is the list of available advocates:
---
{{{availableAdvocates}}}
---

Here is the user's information:
Legal Needs: {{{legalNeeds}}}
Past Reviews from other users (for context): {{{pastReviews}}}

Based on all the information above, provide a list of advocate recommendations that would be suitable for the user. Consider the user's specific legal needs and match them to the specializations and bios of the advocates from the provided list.`,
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
