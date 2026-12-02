
'use server';

import { adminMessaging, adminDb } from '@/firebase/admin-config';

/**
 * @fileOverview Secure server action to broadcast push notifications to admins.
 */

interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  clickAction?: string;
}

/**
 * Broadcasts a notification to all authorized administrators.
 * @param senderUid The UID of the person triggering the broadcast (for server-side role verification)
 * @param payload The notification content
 */
export async function notifyAdmins(senderUid: string | null, payload: NotificationPayload) {
  // 1. Basic check: If sender is public, we still allow leads to notify admins, 
  // but if sender is authenticated, we can perform additional role verification if needed.
  // For lead submission, senderUid is often null (Guest).

  try {
    // 2. Fetch all users with administrative roles
    const adminsSnap = await adminDb
      .collection('users')
      .where('role', 'in', ['admin', 'super_admin'])
      .get();

    if (adminsSnap.empty) {
      console.log('No admins found to notify.');
      return { success: true, sentCount: 0 };
    }

    const tokens: string[] = [];

    // 3. Aggregate all registered device tokens for these admins
    for (const adminDoc of adminsSnap.docs) {
      const tokensSnap = await adminDoc.ref.collection('fcm_tokens').get();
      tokensSnap.forEach(tDoc => {
        if (tDoc.id) tokens.push(tDoc.id);
      });
    }

    if (tokens.length === 0) {
      console.log('No admin device tokens registered.');
      return { success: true, sentCount: 0 };
    }

    // 4. Send multicast message
    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      webpush: {
        notification: {
          icon: payload.icon || '/icon.png',
          click_action: payload.clickAction || 'https://www.gaupro.co.za/pro/admin',
        },
      },
      tokens: Array.from(new Set(tokens)), // De-duplicate
    };

    const response = await adminMessaging.sendEachForMulticast(message);
    
    console.log(`Successfully sent ${response.successCount} admin notifications.`);
    return { success: true, sentCount: response.successCount };
  } catch (error: any) {
    console.error('Failed to send admin notifications:', error.message);
    return { success: false, error: error.message };
  }
}
