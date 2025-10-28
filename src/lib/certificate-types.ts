
import { z } from 'zod';

export const GenerateCertificateInputSchema = z.object({
  studentName: z.string().describe("The full name of the student who completed the internship."),
  internshipTitle: z.string().describe("The title of the internship."),
  companyName: z.string().describe("The name of the company where the internship was completed."),
  completionDate: z.string().describe("The date the internship was completed (e.g., 'August 26, 2024')."),
  companyLogoUrl: z.string().optional().describe("A URL to the company's logo."),
});
export type GenerateCertificateInput = z.infer<typeof GenerateCertificateInputSchema>;

export const GenerateCertificateOutputSchema = z.object({
  certificateMarkdown: z.string().describe('The full certificate formatted as a professional Markdown document.'),
});
export type GenerateCertificateOutput = z.infer<typeof GenerateCertificateOutputSchema>;
