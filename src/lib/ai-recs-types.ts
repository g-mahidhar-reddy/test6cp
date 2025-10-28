
import { z } from 'zod';

// Schema for the student's profile
export const StudentProfileSchema = z.object({
  studentId: z.string().describe('The unique ID of the student.'),
  verifiedSkills: z.array(z.string()).optional().describe("A list of the student's skills that have been validated through an assessment."),
  unverifiedSkills: z.array(z.string()).optional().describe("A list of skills the student has self-declared but not yet validated."),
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
