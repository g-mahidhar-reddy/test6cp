'use server';

import {
  generateResume,
  type GenerateResumeInput,
  type GenerateResumeOutput,
} from '@/ai/flows/generate-resume-flow';

export async function generateResumeAction(
  input: GenerateResumeInput
): Promise<GenerateResumeOutput> {
  try {
    const result = await generateResume(input);
    return result;
  } catch (error) {
    console.error('Error generating resume:', error);
    return {
      resumeMarkdown:
        '# Error\n\nSorry, there was a problem generating your resume. Please try again later.',
    };
  }
}
