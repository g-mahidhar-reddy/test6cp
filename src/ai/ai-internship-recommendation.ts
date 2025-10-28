
'use server';

/**
 * @fileOverview This flow provides AI-powered internship recommendations.
 *
 * - recommendInternships - A function that takes a student profile and a list of internships and returns a personalized, sorted list.
 */

import { ai } from '@/ai/genkit';
import {
  RecommendationInputSchema,
  RecommendationOutputSchema,
  type RecommendationInput,
  type RecommendationOutput,
} from '@/lib/ai-recs-types';


// The exported function that will be called from the frontend.
export async function recommendInternships(input: RecommendationInput): Promise<RecommendationOutput> {
  return recommendInternshipsFlow(input);
}


const prompt = ai.definePrompt({
    name: 'recommendInternshipsPrompt',
    input: { schema: RecommendationInputSchema },
    output: { schema: RecommendationOutputSchema },
    prompt: `You are an expert career counselor for university students. Your task is to analyze a student's profile and a list of available internships to find the best matches.

Return a JSON array of the top 5 most suitable internships, sorted from best match to good match. For each recommended internship, you MUST provide a concise, encouraging, and student-facing "reason" (20-30 words) explaining why it's a great fit.

Analyze the match based on the following criteria, with skill overlap being the most important:
1.  **Verified Skill Overlap**: Give the highest priority to internships where the required skills perfectly match the student's VERIFIED skills.
2.  **Unverified Skill Overlap**: Also find internships that match the student's UNVERIFIED skills. Treat these as strong interests or developing abilities.
3.  **Interests and Career Goals**: Align recommendations with the student's stated interests.
4.  **Experience and Academics**: Consider how the internship aligns with the student's past experience and academic background.

When creating the "reason", mention if the recommendation is based on a verified or unverified skill to give the student better context.

Here is the student's profile:
- Verified Skills: {{#if studentProfile.verifiedSkills}}{{studentProfile.verifiedSkills}}{{else}}None{{/if}}
- Unverified Skills (strong interests): {{#if studentProfile.unverifiedSkills}}{{studentProfile.unverifiedSkills}}{{else}}None{{/if}}
{{#if studentProfile.interests}}- Interests: {{studentProfile.interests}}{{/if}}
{{#if studentProfile.pastExperiences}}- Experience: {{studentProfile.pastExperiences}}{{/if}}
{{#if studentProfile.academicAchievements}}- Academics: {{studentProfile.academicAchievements}}{{/if}}

Here is the list of available internships in JSON format:
{{{json internships}}}

Based on your analysis, provide the top 5 recommendations in a sorted JSON array.`,
});


const recommendInternshipsFlow = ai.defineFlow(
  {
    name: 'recommendInternshipsFlow',
    inputSchema: RecommendationInputSchema,
    outputSchema: RecommendationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output || [];
  }
);
