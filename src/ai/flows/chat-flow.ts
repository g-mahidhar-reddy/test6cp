'use server';

/**
 * @fileOverview Generates intelligent and context-aware responses for a chatbot.
 *
 * - chat - A function that generates a response based on user input and conversation history.
 * - ChatInput - The input type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { ChatInputSchema, type ChatInput } from '@/lib/types';


export async function chat(input: ChatInput): Promise<string> {
  const { output } = await generateChatResponseFlow(input);
  return output?.response || "I'm sorry, I couldn't generate a response.";
}

const GenerateChatResponseOutputSchema = z.object({
  response: z.string().describe('The chatbot response.'),
});

const prompt = ai.definePrompt({
  name: 'generateChatResponsePrompt',
  input: {schema: ChatInputSchema},
  output: { schema: GenerateChatResponseOutputSchema },
  prompt: `You are a helpful and friendly chatbot. Respond to the user's input. Maintain context from the conversation history.

{{#if history}}
Conversation History:
{{#each history}}
{{this.role}}: {{this.content}}
{{/each}}
{{/if}}

User Input: {{message}}

Response: `,
});

const generateChatResponseFlow = ai.defineFlow(
  {
    name: 'generateChatResponseFlow',
    inputSchema: ChatInputSchema,
    outputSchema: GenerateChatResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
