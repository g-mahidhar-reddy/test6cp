'use server';

/**
 * @fileOverview This flow provides AI-powered internship recommendations.
 *
 * - recommendInternships - A function that takes a student profile and a list of internships and returns a personalized, sorted list.
 * - StudentProfile - The input type for the student's profile.
 * - InternshipForAI - The input type for an internship.
 * - RecommendationInput - The input type for the recommendInternships function.
 * - RecommendationOutput - The return type for the recommendInternships function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schema for the student's profile
export const StudentProfileSchema = z.object({
  studentId: z.string().describe('The unique ID of the student.'),
  skills: z.array(z.string()).describe("A list of the student's skills."),
  interests: z.array(z.string()).optional().describe("A list of the student's interests or career goals."),
  pastExperiences: z.string().optional().describe('A summary of past work or project experiences.'),
  academicAchievements: z.string().optional().describe('A summary of academic achievements, like GPA or relevant coursework.'),
});
export type StudentProfile = z.infer<typeof StudentProfileSchema>;

// Schema for the internship data
export const InternshipForAISchema = z.object({
  id: z.string().describe('Unique identifier for the internship.'),
  title: z.string().describe('Title of the internship.'),
  companyName: z.string().describe('Name of the company offering the internship.'),
  description: z.string().describe('Detailed description of the internship.'),
  requiredSkills: z.array(z.string()).describe('List of skills required for the internship.'),
  credits: z.number().optional().describe('Number of credits for the internship.'),
  duration: z.string().optional().describe('Duration of the internship.'),
  location: z.string().optional().describe('Location of the internship.'),
  stipend: z.string().optional().describe('Stipend offered for the internship.'),
  verified: z.boolean().optional().describe('Whether the internship is from a verified partner.'),
  companyLogoUrl: z.string().optional(),
  postedBy: z.string().optional(),
});
export type InternshipForAI = z.infer<typeof InternshipForAISchema>;

// Schema for the recommended internship, which includes a reason
const RecommendedInternshipSchema = InternshipForAISchema.extend({
  reason: z.string().describe('A brief, student-facing explanation for why this internship is a good match.'),
});

// Input schema for the main flow
export const RecommendationInputSchema = z.object({
  studentProfile: StudentProfileSchema,
  internships: z.array(InternshipForAISchema),
});
export type RecommendationInput = z.infer<typeof RecommendationInputSchema>;

// Output schema for the main flow
export const RecommendationOutputSchema = z.array(RecommendedInternshipSchema);
export type RecommendationOutput = z.infer<typeof RecommendationOutputSchema>;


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

Analyze the match based on the following criteria:
1.  **Skill Overlap**: Prioritize internships where the student's skills strongly match the required skills.
2.  **Interests and Career Goals**: If interests are provided, align recommendations with those.
3.  **Experience and Academics**: Consider how the internship aligns with the student's past experience and academic background.

Here is the student's profile:
- Skills: {{#each studentProfile.skills}}{{this}}, {{/each}}
{{#if studentProfile.interests}}- Interests: {{#each studentProfile.interests}}{{this}}, {{/each}}{{/if}}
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
