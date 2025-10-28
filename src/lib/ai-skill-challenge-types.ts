
import { z } from 'zod';
import type { InternshipDifficulty } from './types';

// Input schema for the skill challenge generation flow
export const SkillChallengeInputSchema = z.object({
  skill: z.string().describe('The skill for which to generate a challenge question.'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).describe('The difficulty of the questions.'),
});
export type SkillChallengeInput = z.infer<typeof SkillChallengeInputSchema>;


// Schema for a single multiple-choice question
export const QuestionSchema = z.object({
  question: z.string().describe('The multiple-choice question.'),
  options: z.array(z.string()).length(4).describe('An array of 4 possible answers.'),
  correctAnswer: z.string().describe('The correct answer from the options array.'),
});
export type Question = z.infer<typeof QuestionSchema>;


// Output schema for the skill challenge, which is now an array of questions
export const SkillChallengeSchema = z.object({
  questions: z.array(QuestionSchema).describe('An array of 10 multiple-choice questions for the skill.')
});
export type SkillChallenge = z.infer<typeof SkillChallengeSchema>;
