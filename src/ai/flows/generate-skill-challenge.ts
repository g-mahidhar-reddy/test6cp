
'use server';

/**
 * @fileOverview Generates a simple multiple-choice question to validate a user's skill.
 *
 * - generateSkillChallenge - A function that creates a single quiz question.
 * - SkillChallengeInput - The input type for the function.
 * - SkillChallenge - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import { SkillChallengeInputSchema, SkillChallengeSchema, type SkillChallengeInput, type SkillChallenge } from '@/lib/ai-skill-challenge-types';

export async function generateSkillChallenge(input: SkillChallengeInput): Promise<SkillChallenge | null> {
  return generateSkillChallengeFlow(input);
}


const prompt = ai.definePrompt({
  name: 'generateSkillChallengePrompt',
  input: {schema: SkillChallengeInputSchema},
  output: {schema: SkillChallengeSchema},
  prompt: `You are an expert quiz master for technical and business skills.
Your task is to create one simple, clear, multiple-choice question to test a user's basic knowledge of a given skill.

The question should be fundamental and something a beginner with real knowledge should be able to answer.
Provide 4 options, where one is clearly correct and the others are plausible but incorrect.
The options should not be "All of the above" or "None of the above".

Skill to test: {{skill}}

Generate the question and options now.
`,
});

const generateSkillChallengeFlow = ai.defineFlow(
  {
    name: 'generateSkillChallengeFlow',
    inputSchema: SkillChallengeInputSchema,
    outputSchema: SkillChallengeSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output;
  }
);
