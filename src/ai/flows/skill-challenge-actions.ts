'use server';

import {
  generateSkillChallenge,
  type SkillChallengeInput,
  type SkillChallenge,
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
  } catch (error) {
    console.error('Error getting skill challenge:', error);
    throw new Error('Failed to fetch AI skill challenge.');
  }
}
