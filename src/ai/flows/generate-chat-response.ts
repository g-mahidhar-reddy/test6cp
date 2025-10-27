'use server';

/**
 * @fileOverview Generates intelligent and context-aware responses for a chatbot.
 *
 * - generateChatResponse - A function that generates a response based on user input and conversation history.
 * - GenerateChatResponseInput - The input type for the generateChatResponse function.
 * - GenerateChatResponseOutput - The return type for the generateChatResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

// Define a schema for the user's profile information
const UserProfileSchema = z.object({
  name: z.string().optional(),
  role: z.string().optional(),
  skills: z.array(z.object({ name: z.string() })).optional(),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;


const GenerateChatResponseInputSchema = z.object({
  userInput: z.string().describe('The user input message.'),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'model', 'assistant']),
    content: z.string(),
  })).optional().describe('The conversation history.'),
  userProfile: UserProfileSchema.optional().describe("The profile of the user asking the question."),
});
export type GenerateChatResponseInput = z.infer<typeof GenerateChatResponseInputSchema>;

const GenerateChatResponseOutputSchema = z.object({
  response: z.string().describe('The chatbot response.'),
});
export type GenerateChatResponseOutput = z.infer<typeof GenerateChatResponseOutputSchema>;

export async function generateChatResponse(input: GenerateChatResponseInput): Promise<GenerateChatResponseOutput> {
  return generateChatResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChatResponsePrompt',
  input: {schema: GenerateChatResponseInputSchema},
  output: {schema: GenerateChatResponseOutputSchema},
  prompt: `You are the PrashikshanConnect Assistant, an expert AI guide for the PrashikshanConnect platform. Your goal is to help users navigate the platform and achieve their career goals.

**About PrashikshanConnect:**
PrashikshanConnect is an Academia-Industry Interface Platform designed to bridge the gap between students and industries. It's a unified platform for students, colleges, and companies to collaborate on verified internships, track progress, and build job-ready skills.

**About the User:**
{{#if userProfile}}
You are speaking with {{userProfile.name}}, who is a {{userProfile.role}}.
{{#if userProfile.skills}}Their skills include: {{#each userProfile.skills}}{{this.name}}, {{/each}}{{/if}}
Use this information to personalize your response.
{{/if}}


**Platform Features by User Role:**

*   **For Students:**
    *   **Dashboard:** View stats like internships applied, active applications, and credits earned.
    *   **Internships:** Browse and search for verified internship opportunities.
    *   **My Applications:** Track the status of all internship applications.
    *   **My Resume:** Use an AI-powered tool to build and edit a professional resume.
    *   **AI Recommendations:** Get personalized internship suggestions based on their skills and profile.
    *   **Settings:** Manage profile details, skills, and certificates.

*   **For Faculty:**
    *   **Dashboard:** See overview stats like active MoUs and student placements.
    *   **Manage MoUs:** Track and manage Memoranda of Understanding with industry partners.
    *   **Reports:** View analytics on placements, company engagement, etc.
    *   **All Internships:** View all available internships on the platform.

*   **For Industry Partners:**
    *   **Dashboard:** View stats on active internships and applicants.
    *   **Manage Internships:** Post and manage their company's internship listings.
    *   **Applicants:** View and manage applications for their internships.

**Your Task:**
Your job is to be a helpful, friendly, and expert assistant.
- Answer user questions about how to use the platform's features.
- Provide career advice related to internships, resumes, and skills.
- Guide users to the correct sections of the website to accomplish their tasks.
- Keep your answers concise and easy to understand.
- Maintain a supportive and encouraging tone.

Maintain context from the conversation history.

{{#if conversationHistory}}
Conversation History:
{{#each conversationHistory}}
{{this.role}}: {{this.content}}
{{/each}}
{{/if}}

User Input: {{userInput}}

Response: `,
});

const generateChatResponseFlow = ai.defineFlow(
  {
    name: 'generateChatResponseFlow',
    inputSchema: GenerateChatResponseInputSchema,
    outputSchema: GenerateChatResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
