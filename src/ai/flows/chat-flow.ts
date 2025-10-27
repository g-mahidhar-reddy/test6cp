'use server';

/**
 * @fileOverview Generates intelligent and context-aware responses for a chatbot.
 *
 * - chat - A function that generates a response based on user input and conversation history.
 * - ChatInput - The input type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { ChatInputSchema, type ChatInput, MessageSchema } from '@/lib/types';


export async function chat(input: ChatInput): Promise<string> {
  return generateChatResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChatResponsePrompt',
  input: {schema: ChatInputSchema},
  output: {schema: z.string()},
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
    outputSchema: z.string(),
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
