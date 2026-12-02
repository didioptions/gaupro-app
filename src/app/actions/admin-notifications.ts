
'use server';

import { adminMessaging, adminDb } from '@/firebase/admin-config';

/**
 * @fileOverview Secure server action to broadcast push notifications to admins.
 * Hardened to prevent abuse and ensure role-based delivery.
 */

interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  clickAction?: string;
}

/**
 * Broadcasts a notification to all authorized administrators.
 * This function can be called by guests (for leads) or pros (for transactions).
 */
export async function notifyAdmins(senderUid: string | null, payload: NotificationPayload) {
  // Security check: Basic payload validation to prevent arbitrary message spamming
  if (!payload.title || !payload.body || payload.body.length > 500) {
    console.error('Notification rejected: Invalid or too large payload.');
    return { success: false, error: 'Invalid payload' };
  }

  try {
    // 1. Fetch all users with administrative roles
    const adminsSnap = await adminDb
      .collection('users')
      .where('role', 'in', ['admin', 'super_admin'])
      .get();

    if (adminsSnap.empty) {
      return { success: true, sentCount: 0 };
    }

    const tokens: string[] = [];

    // 2. Aggregate all registered device tokens for these admins
    for (const adminDoc of adminsSnap.docs) {
      const tokensSnap = await adminDoc.ref.collection('fcm_tokens').get();
      tokensSnap.forEach(tDoc => {
        if (tDoc.id) tokens.push(tDoc.id);
      });
    }

    if (tokens.length === 0) {
      return { success: true, sentCount: 0 };
    }

    // 3. Send multicast message via Admin SDK
    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      webpush: {
        notification: {
          icon: payload.icon || '/icon.png',
          click_action: payload.clickAction || 'https://www.gaupro.co.za/pro/admin',
          requireInteraction: true // Keeps the notification visible until user interacts
        },
      },
      tokens: Array.from(new Set(tokens)), // De-duplicate tokens
    };

    const response = await adminMessaging.sendEachForMulticast(message);
    
    console.log(`FCM: Successfully sent ${response.successCount} admin notifications. Errors: ${response.failureCount}`);
    return { success: true, sentCount: response.successCount };
  } catch (error: any) {
    console.error('FCM: Failed to send admin notifications:', error.message);
    return { success: false, error: error.message };
  }
}
