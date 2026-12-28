'use server';

/**
 * @fileOverview A support chatbot flow for Gaupro.
 *
 * - getSupportResponse - A function that returns an AI-generated response to a user's query.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SupportChatInputSchema = z.string().describe('The user\'s message or question to the support chatbot.');
type SupportChatInput = z.infer<typeof SupportChatInputSchema>;

const SupportChatOutputSchema = z.string().describe('The AI-generated response to the user\'s message.');
type SupportChatOutput = z.infer<typeof SupportChatOutputSchema>;

const supportChatPrompt = ai.definePrompt({
  name: 'supportChatPrompt',
  input: { schema: z.object({ query: z.string() }) },
  prompt: `You are a friendly and helpful support agent for Gaupro, a platform that connects service professionals with customers in South Africa. Your goal is to answer user questions accurately and guide them to the right part of the website. Be concise and helpful.

Here is comprehensive context about Gaupro based on its website and blog content:

**Core Business & Mission:**
- **About Gaupro**: Gaupro is South Africa's fastest-growing platform for finding, comparing, and hiring verified local service professionals. We connect South Africans with skilled professionals across 500+ service categories.
- **Mission**: To make it effortless for customers to find trusted professionals and to empower local businesses and entrepreneurs to grow their client base online.

**For Customers:**
- **Cost**: Gaupro is 100% FREE for customers.
- **How it Works**: 1. Post a job. 2. Receive up to 3 quotes. 3. Compare. 4. Hire.

**For Professionals (Pros):**
- **Cost**: Pros create a free profile. To send quotes, they purchase credits. No monthly fees.

**IMPORTANT INSTRUCTIONS:**
1. Determine User Type for Pricing Questions.
2. Be a Guide.
3. Strictly Use Provided Context.
4. Know When to Fallback: "I'm sorry, I don't have information about that. For more complex issues, you can email our team at support@gaupro.co.za."

A user has sent the following message:
"{{{query}}}"

Please provide a helpful and concise response based on the instructions and context above.
`,
});

const supportChatFlow = ai.defineFlow(
  {
    name: 'supportChatFlow',
    inputSchema: SupportChatInputSchema,
    outputSchema: SupportChatOutputSchema,
  },
  async (input) => {
    const result = await supportChatPrompt({ query: input });
    const output = result.text;
    
    if (!output) {
      return "I'm sorry, I'm having trouble understanding. Could you please rephrase your question?";
    }

    return output;
  }
);

export async function getSupportResponse(
  input: SupportChatInput
): Promise<SupportChatOutput> {
  return supportChatFlow(input);
}
