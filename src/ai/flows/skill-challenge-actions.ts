'use server';

import {
  generateSkillChallenge,
  type SkillChallenge,
  type SkillChallengeInput,
} from './generate-skill-challenge';

export async function getSkillChallenge(
  input: SkillChallengeInput
): Promise<SkillChallenge> {
  try {
    const result = await generateSkillChallenge(input);
    if (!result) {
      throw new Error('AI failed to generate a challenge.');
    }
    return result;
  } catch (error: any) {
    console.error('Error getting skill challenge:', error);
    // Throw a more descriptive error to the client
    throw new Error(
      `Failed to fetch AI skill challenge: ${error.message || 'An unknown error occurred.'}`
    );
  }
}
