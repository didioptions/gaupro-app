'use server';

/**
 * @fileOverview Secure server action for company review submissions.
 * 
 * - submitReview: Validates and records a review from any visitor (public).
 * - Enforces 'pending' status for moderation.
 * - Performs basic fraud/spam scoring.
 */

import { adminDb } from '@/firebase/admin-config';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';

const ReviewSubmissionSchema = z.object({
  proId: z.string().min(1, "Professional ID is required"),
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional(),
  rating: z.number().min(1, "Minimum rating is 1").max(5, "Maximum rating is 5"),
  comment: z.string().min(10, "Review must be at least 10 characters"),
});

export async function submitReview(data: any) {
  try {
    // 1. Validate malformed or empty submissions
    const validated = ReviewSubmissionSchema.parse(data);
    
    // 2. Verify professional exists
    const proRef = adminDb.collection('professionalProfiles').doc(validated.proId);
    const proSnap = await proRef.get();
    
    if (!proSnap.exists) {
      return { success: false, error: "Professional business not found." };
    }

    const proData = proSnap.data();

    // 3. Spam / Abuse Protection (Basic)
    const spamKeywords = ['crypto', 'invest', 'bitcoin', 'scam', 'fake', 'porn', 'earn money', 'whatsapp me'];
    const lowerComment = validated.comment.toLowerCase();
    
    let fraudScore = 0;
    // Short reviews with many keywords are suspicious
    if (validated.comment.length < 20) fraudScore += 20;
    
    spamKeywords.forEach(keyword => {
      if (lowerComment.includes(keyword)) fraudScore += 30;
    });

    // 4. Create Review Document in subcollection
    const reviewId = Math.random().toString(36).substring(2, 15);
    const reviewRef = proRef.collection('reviews').doc(reviewId);

    const reviewDoc = {
      id: reviewId,
      author: validated.name,
      phone: validated.phone || '',
      rating: validated.rating,
      comment: validated.comment,
      proUid: validated.proId,
      proName: proData?.name || 'Professional',
      status: fraudScore > 60 ? 'flagged' : 'pending', // Automatic moderation queue
      fraudScore,
      dateCreated: new Date().toISOString(),
      createdAt: FieldValue.serverTimestamp(),
    };

    await reviewRef.set(reviewDoc);

    return { success: true };
  } catch (error: any) {
    console.error("Review submission failed:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}
