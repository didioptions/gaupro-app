'use server';

import { adminMessaging, adminDb } from '@/firebase/admin-config';

/**
 * @fileOverview Hardened server action to broadcast push notifications to admins.
 * Uses event-based messaging to prevent arbitrary spamming.
 */

type NotificationEvent = 
  | 'LEAD_CREATED' 
  | 'PRO_REGISTERED' 
  | 'CREDIT_PURCHASE' 
  | 'LEAD_UNLOCKED';

interface EventMetadata {
  category?: string;
  location?: string;
  name?: string;
  amount?: number;
  zar?: number;
}

/**
 * Broadcasts a notification to all authorized administrators based on a trusted event.
 */
export async function notifyAdmins(event: NotificationEvent, metadata: EventMetadata) {
  // 1. Generate secure, server-side content based on event type
  let title = '';
  let body = '';
  let clickAction = 'https://www.gaupro.co.za/pro/admin';

  switch (event) {
    case 'LEAD_CREATED':
      title = '🚨 New Lead Posted';
      body = `${metadata.category || 'Service'} needed in ${metadata.location || 'South Africa'}.`;
      clickAction = 'https://www.gaupro.co.za/pro/admin/leads';
      break;
    case 'PRO_REGISTERED':
      title = '🆕 New Pro Registered';
      body = `${metadata.name || 'A new professional'} has joined GauPro.`;
      clickAction = 'https://www.gaupro.co.za/pro/admin/pros';
      break;
    case 'CREDIT_PURCHASE':
      title = '💰 Credit Purchase';
      body = `${metadata.name || 'A pro'} bought ${metadata.amount} credits (R${metadata.zar}).`;
      clickAction = 'https://www.gaupro.co.za/pro/admin/credits';
      break;
    case 'LEAD_UNLOCKED':
      title = '🔑 Lead Unlocked';
      body = `${metadata.name || 'A pro'} unlocked a ${metadata.category || 'job'} lead.`;
      clickAction = 'https://www.gaupro.co.za/pro/admin/leads';
      break;
    default:
      return { success: false, error: 'Invalid event' };
  }

  try {
    // 2. Fetch all users with administrative roles
    const adminsSnap = await adminDb
      .collection('users')
      .where('role', 'in', ['admin', 'super_admin'])
      .get();

    if (adminsSnap.empty) return { success: true, sentCount: 0 };

    const tokens: string[] = [];

    // 3. Aggregate all registered device tokens
    for (const adminDoc of adminsSnap.docs) {
      const tokensSnap = await adminDoc.ref.collection('fcm_tokens').get();
      tokensSnap.forEach(tDoc => {
        if (tDoc.id) tokens.push(tDoc.id);
      });
    }

    if (tokens.length === 0) return { success: true, sentCount: 0 };

    // 4. Send multicast message
    const message = {
      notification: { title, body },
      webpush: {
        notification: {
          icon: '/icon.png',
          click_action: clickAction,
          requireInteraction: true
        },
      },
      tokens: Array.from(new Set(tokens)),
    };

    const response = await adminMessaging.sendEachForMulticast(message);
    return { success: true, sentCount: response.successCount };
  } catch (error: any) {
    console.error('FCM Error:', error.message);
    return { success: false, error: error.message };
  }
}
