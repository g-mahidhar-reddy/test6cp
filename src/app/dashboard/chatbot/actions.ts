'use server';

import {
  generateChatResponse,
  type GenerateChatResponseInput,
} from '@/ai/flows/generate-chat-response';
import type { Message } from '@/lib/types';


export async function handleSendMessage(
  input: GenerateChatResponseInput
): Promise<{ updatedConversationHistory: Message[] }> {
  const { userInput, conversationHistory = [], userProfile } = input;
  
  try {
    // Add the new user message to the history that we'll send to the AI
    const historyWithUserInput = [...conversationHistory, { role: 'user' as const, content: userInput }];

    const result = await generateChatResponse({
      userInput: userInput,
      conversationHistory: historyWithUserInput.map(m => ({ role: m.role, content: m.content })),
      userProfile: userProfile,
    });

    if (!result.response) {
      throw new Error("AI response is invalid.");
    }
    
    // Add the AI's response to the history
    const updatedHistory = [...historyWithUserInput, { role: 'model' as const, content: result.response }];
    
    return {
      updatedConversationHistory: updatedHistory,
    };
  } catch (error) {
    console.error('Error in handleSendMessage:', error);
    const errorMessage =
      "I'm sorry, but I encountered an error. Please try again later.";
    
    const historyWithUserInput = [...conversationHistory, { role: 'user' as const, content: userInput }];
    const updatedHistory = [
      ...historyWithUserInput,
      { role: 'model' as const, content: errorMessage },
    ];
    
    return {
      updatedConversationHistory: updatedHistory,
    };
  }
}
