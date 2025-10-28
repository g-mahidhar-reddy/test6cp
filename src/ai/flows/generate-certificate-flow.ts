
'use server';

/**
 * @fileOverview This flow generates a professional Certificate of Completion in Markdown format.
 *
 * - generateCertificate - A function that takes student and internship details and returns a formatted certificate.
 */

import { ai } from '@/ai/genkit';
import {
  GenerateCertificateInputSchema,
  GenerateCertificateOutputSchema,
  type GenerateCertificateInput,
  type GenerateCertificateOutput,
} from '@/lib/certificate-types';

export async function generateCertificate(input: GenerateCertificateInput): Promise<GenerateCertificateOutput> {
  return generateCertificateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCertificatePrompt',
  input: { schema: GenerateCertificateInputSchema },
  output: { schema: GenerateCertificateOutputSchema },
  prompt: `You are an expert designer of professional certificates.
Generate a "Certificate of Completion" in Markdown format.
The tone should be formal and celebratory.
The layout should be clean, professional, and centered.

Use the following information:
- Student's Name: {{studentName}}
- Internship Title: {{internshipTitle}}
- Company Name: {{companyName}}
- Completion Date: {{completionDate}}
- Company Logo URL: {{companyLogoUrl}}

Structure the certificate like this:
1. A main heading: "Certificate of Completion".
2. A subheading: "Proudly Presented To".
3. The student's name, as a large, prominent heading.
4. A paragraph stating that the student has successfully completed the internship. Include the internship title and company name in this paragraph. Make it sound official.
5. A section for "Date" and "Signature". Use placeholder lines for the signature.
6. If a company logo URL is provided, include it as an image at the top or bottom.

The entire output must be a single Markdown string.
---
Example structure:

# Certificate of Completion
{{#if companyLogoUrl}}![{{companyName}} Logo]({{companyLogoUrl}}){{/if}}
## Proudly Presented To
# {{studentName}}

For successfully completing the **{{internshipTitle}}** at **{{companyName}}**.
<p>---</p>
### {{completionDate}}
**Date**
<p>---</p>
### _________________________
**Signature**
`,
});

const generateCertificateFlow = ai.defineFlow(
  {
    name: 'generateCertificateFlow',
    inputSchema: GenerateCertificateInputSchema,
    outputSchema: GenerateCertificateOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output || { certificateMarkdown: "Could not generate certificate." };
  }
);

// Server action wrapper
export async function generateCertificateAction(
  input: GenerateCertificateInput
): Promise<GenerateCertificateOutput> {
  try {
    const result = await generateCertificate(input);
    return result;
  } catch (error) {
    console.error('Error generating certificate:', error);
    return {
      certificateMarkdown:
        '# Error\n\nSorry, there was a problem generating your certificate. Please try again later.',
    };
  }
}
