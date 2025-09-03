'use server';
/**
 * @fileOverview An AI agent that suggests meals based on a text prompt.
 *
 * - suggestMealsFromPrompt - A function that handles the meal suggestion process.
 * - SuggestMealsFromPromptInput - The input type for the suggestMealsFromPrompt function.
 * - SuggestMealsFromPromptOutput - The return type for the suggestMealsFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMealsFromPromptInputSchema = z.object({
  prompt: z.string().describe('A text prompt describing the desired meal.'),
});
export type SuggestMealsFromPromptInput = z.infer<typeof SuggestMealsFromPromptInputSchema>;

const SuggestMealsFromPromptOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of meal suggestions.'),
});
export type SuggestMealsFromPromptOutput = z.infer<typeof SuggestMealsFromPromptOutputSchema>;

export async function suggestMealsFromPrompt(input: SuggestMealsFromPromptInput): Promise<SuggestMealsFromPromptOutput> {
  return suggestMealsFromPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMealsFromPromptPrompt',
  input: {schema: SuggestMealsFromPromptInputSchema},
  output: {schema: SuggestMealsFromPromptOutputSchema},
  prompt: `You are a meal suggestion expert.  The user will provide you a prompt describing what they are in the mood for, and you should provide an array of suggestions.

User Prompt: {{{prompt}}}

Suggestions:`,
});

const suggestMealsFromPromptFlow = ai.defineFlow(
  {
    name: 'suggestMealsFromPromptFlow',
    inputSchema: SuggestMealsFromPromptInputSchema,
    outputSchema: SuggestMealsFromPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
