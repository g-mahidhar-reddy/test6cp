import { z } from 'zod';

// Input schema for the skill challenge generation flow
export const SkillChallengeInputSchema = z.object({
  skill: z.string().describe('The skill for which to generate a challenge question.'),
});
export type SkillChallengeInput = z.infer<typeof SkillChallengeInputSchema>;


// Output schema for the skill challenge
export const SkillChallengeSchema = z.object({
  question: z.string().describe('The multiple-choice question.'),
  options: z.array(z.string()).length(4).describe('An array of 4 possible answers.'),
  correctAnswer: z.string().describe('The correct answer from the options array.'),
});
export type SkillChallenge = z.infer<typeof SkillChallengeSchema>;
