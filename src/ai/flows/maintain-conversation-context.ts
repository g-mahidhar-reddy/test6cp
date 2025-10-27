'use server';

/**
 * @fileOverview This flow maintains the context of a conversation with a chatbot.
 *
 * - maintainConversationContext - A function that handles the conversation and maintains context.
 * - MaintainConversationContextInput - The input type for the maintainConversationContext function.
 * - MaintainConversationContextOutput - The return type for the maintainConversationContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MaintainConversationContextInputSchema = z.object({
  message: z.string().describe('The user message to the chatbot.'),
  conversationHistory: z.array(z.object({role: z.string(), content: z.string()})).optional().describe('The history of the conversation.'),
});
export type MaintainConversationContextInput = z.infer<typeof MaintainConversationContextInputSchema>;

const MaintainConversationContextOutputSchema = z.object({
  response: z.string().describe('The chatbot response to the user message.'),
  updatedConversationHistory: z.array(z.object({role: z.string(), content: z.string()})).describe('The updated history of the conversation, including the latest message and response.'),
});
export type MaintainConversationContextOutput = z.infer<typeof MaintainConversationContextOutputSchema>;

const shouldStoreMessage = ai.defineTool({
  name: 'shouldStoreMessage',
  description: 'Determines whether to store a message in the conversation history based on its content and relevance.',
  inputSchema: z.object({
    message: z.string().describe('The message to be evaluated.'),
  }),
  outputSchema: z.boolean().describe('A boolean value indicating whether the message should be stored (true) or not (false).'),
}, async (input) => {
  // Basic implementation: store all messages for now
  return true;
});

export async function maintainConversationContext(input: MaintainConversationContextInput): Promise<MaintainConversationContextOutput> {
  return maintainConversationContextFlow(input);
}

const conversationPrompt = ai.definePrompt({
  name: 'conversationPrompt',
  input: {schema: MaintainConversationContextInputSchema},
  output: {schema: z.string().describe('The chatbot response.')},
  prompt: `You are a helpful chatbot. Respond to the user message based on the conversation history. Use the information to provide relevant and coherent responses.\n\nConversation History:\n{{#each conversationHistory}}\n{{this.role}}: {{this.content}}\n{{/each}}\n\nUser Message: {{{message}}}`,
});

const maintainConversationContextFlow = ai.defineFlow(
  {
    name: 'maintainConversationContextFlow',
    inputSchema: MaintainConversationContextInputSchema,
    outputSchema: MaintainConversationContextOutputSchema,
  },
  async input => {
    const {message, conversationHistory = []} = input;

    const {output: response} = await conversationPrompt({
      message: message,
      conversationHistory: conversationHistory,
    });

    const shouldStore = await shouldStoreMessage({message});

    let updatedConversationHistory = [...conversationHistory];
    if (shouldStore) {
      updatedConversationHistory.push({role: 'user', content: message});
      updatedConversationHistory.push({role: 'chatbot', content: response!});
    }

    return {response: response!, updatedConversationHistory: updatedConversationHistory};
  }
);
