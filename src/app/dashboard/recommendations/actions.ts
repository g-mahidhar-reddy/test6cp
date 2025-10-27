'use server';

import {
  recommendInternships,
  type RecommendationInput,
  type RecommendationOutput,
} from '@/ai/ai-internship-recommendation';

export async function getRecommendations(
  input: RecommendationInput
): Promise<RecommendationOutput> {
  try {
    const result = await recommendInternships(input);
    return result;
  } catch (error) {
    console.error('Error getting recommendations:', error);
    // In a real app, you might want more robust error handling,
    // but for now, we'll re-throw to be caught by the client.
    throw new Error('Failed to fetch AI recommendations.');
  }
}
