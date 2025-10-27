'use server';

/**
 * @fileOverview This flow generates a professional resume in Markdown format based on a user's profile.
 *
 * - generateResume - A function that takes a user's profile and returns a formatted resume.
 * - GenerateResumeInput - The input type for the generateResume function.
 * - GenerateResumeOutput - The return type for the generateResume function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { GenerateResumeInputSchema, GenerateResumeOutputSchema, type GenerateResumeInput, type GenerateResumeOutput } from '@/lib/resume-types';


export async function generateResume(input: GenerateResumeInput): Promise<GenerateResumeOutput>{
  return generateResumeFlow(input);
}


const prompt = ai.definePrompt({
  name: 'generateResumePrompt',
  input: {schema: GenerateResumeInputSchema},
  output: {schema: GenerateResumeOutputSchema},
  model: 'googleai/gemini-pro',
  prompt: `You are an expert resume writer. Generate a professional resume in Markdown format based on the following user profile.

Use standard Markdown for formatting (e.g., # for H1, ### for H3, * for list items, --- for horizontal rules).
Organize the sections logically: Summary, Education, Skills, Certifications, Projects, Experience.
If a section has no data (e.g., no certifications), omit that section entirely.
For skills, categorize them if possible (e.g., Programming Languages, Tools, Soft Skills).
Create a concise and impactful professional summary based on the user's profile.
The entire output must be a single Markdown string.

User Profile:
- Name: {{profile.name}}
- Email: {{profile.email}}
- Phone: {{profile.phone}}
- LinkedIn: {{profile.linkedinUrl}}
- Portfolio: {{profile.portfolioUrl}}
- College: {{profile.college}}
- Branch: {{profile.branch}}
- Semester: {{profile.semester}}
- GPA: {{profile.gpa}}
- Skills: {{#each profile.skills}}- {{this.name}} ({{this.type}}){{/each}}
- Certifications: {{#each profile.certifications}}- {{this}}{{/each}}
`,
});

const generateResumeFlow = ai.defineFlow(
  {
    name: 'generateResumeFlow',
    inputSchema: GenerateResumeInputSchema,
    outputSchema: GenerateResumeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output || { resumeMarkdown: "Could not generate resume. Please ensure your profile is complete." };
  }
);
