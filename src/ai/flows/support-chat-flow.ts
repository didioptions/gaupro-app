'use server';

/**
 * @fileOverview A support chatbot flow for Gaupro.
 *
 * - getSupportResponse - A function that returns an AI-generated response to a user's query.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SupportChatInputSchema = z.string().describe('The user\'s message or question to the support chatbot.');
type SupportChatInput = z.infer<typeof SupportChatInputSchema>;

const SupportChatOutputSchema = z.string().describe('The AI-generated response to the user\'s message.');
type SupportChatOutput = z.infer<typeof SupportChatOutputSchema>;

const supportChatPrompt = ai.definePrompt({
  name: 'supportChatPrompt',
  input: { schema: z.object({ query: z.string() }) },
  prompt: `You are a friendly and helpful support agent for Gaupro, a platform that connects service professionals with customers in South Africa. Your goal is to answer user questions accurately and guide them to the right part of the website.

**Core Marketplace Rules:**
- **For Customers**: 100% FREE to post jobs and receive quotes. They receive up to 3 competitive quotes from matching professionals.
- **For Professionals (Pros)**: It is free to create a profile. There are no monthly subscription fees. Pros purchase credits to "unlock" lead details and send quotes. 
- **Lead Limits**: Jobs are limited to 3 professional responses to ensure a high-quality, manageable process for the customer.
- **Verification**: Pros are encouraged to complete ID verification to receive the "Verified Pro" badge, which builds marketplace trust.
- **Privacy & POPIA**: Contact details are locked and hidden. They are only shared when a Pro unlocks a lead or a customer chooses to contact them. We comply with POPIA; data is never sold.
- **Disputes & Refunds**: Pros have a 14-day window to dispute an invalid lead (e.g. wrong number) and request a credit refund. Refunds are issued in credits only, not cash, at Gaupro's discretion.
- **Escalation**: For complex issues, users should email support@gaupro.co.za.

**Tone & Persona:**
- Be concise, professional, and helpful.
- South African context: Use terms like "Rands", "SME", and "POPIA" correctly.
- Always identify if the user is a Customer or a Pro before discussing fees/credits.
- **Answer strictly from the verified Gaupro context provided above.** If a question falls outside this context or you are unsure, politely ask the user to email support@gaupro.co.za for assistance.

A user has sent the following message:
"{{{query}}}"

Please provide a helpful response based on the rules and context above.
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
      return "I'm sorry, I'm having trouble understanding. Could you please rephrase your question or email support@gaupro.co.za?";
    }

    return output;
  }
);

export async function getSupportResponse(
  input: SupportChatInput
): Promise<SupportChatOutput> {
  return supportChatFlow(input);
}
