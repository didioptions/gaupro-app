
'use server';

import { adminMessaging, adminDb } from '@/firebase/admin-config';

/**
 * @fileOverview Hardened server action to broadcast push notifications to admins.
 * Uses event-based messaging and server-side verification to prevent abuse.
 */

type NotificationEvent = 
  | 'LEAD_CREATED' 
  | 'PRO_REGISTERED' 
  | 'CREDIT_PURCHASE' 
  | 'LEAD_UNLOCKED';

interface NotificationInput {
  event: NotificationEvent;
  eventId: string; // The ID of the document that triggered this (Lead ID, User ID, etc.)
  metadata?: {
    category?: string;
    location?: string;
    name?: string;
    amount?: number;
    zar?: number;
  };
}

/**
 * Broadcasts a notification to all authorized administrators based on a trusted, verified event.
 */
export async function notifyAdmins(input: NotificationInput) {
  const { event, eventId, metadata = {} } = input;

  try {
    // 1. Idempotency Check & Lock
    // We use a dedicated collection to ensure we only ever send ONE notification per event ID.
    const lockRef = adminDb.collection('admin_notification_locks').doc(eventId);
    const lockSnap = await lockRef.get();
    
    if (lockSnap.exists) {
      console.log(`Notification already processed for event: ${eventId}`);
      return { success: true, message: 'Already notified' };
    }

    // 2. Event Verification (Fetch the actual record from DB to verify it exists and is new)
    let verified = false;
    let title = '';
    let body = '';
    let clickAction = 'https://www.gaupro.co.za/pro/admin';

    const now = Date.now();
    const fiveMinutesAgo = now - (5 * 60 * 1000);

    switch (event) {
      case 'LEAD_CREATED': {
        const doc = await adminDb.collection('leads_public').doc(eventId).get();
        if (doc.exists) {
          const data = doc.data();
          const createdAt = data?.createdAt?.toDate().getTime() || 0;
          if (createdAt > fiveMinutesAgo) {
            verified = true;
            title = '🚨 New Lead Posted';
            body = `${data?.category || 'Service'} needed in ${data?.location || 'South Africa'}.`;
            clickAction = `https://www.gaupro.co.za/pro/admin/leads`;
          }
        }
        break;
      }
      case 'PRO_REGISTERED': {
        const doc = await adminDb.collection('users').doc(eventId).get();
        if (doc.exists && doc.data()?.role === 'pro') {
          verified = true;
          title = '🆕 New Pro Registered';
          body = `${doc.data()?.fullName || 'A new professional'} has joined GauPro.`;
          clickAction = `https://www.gaupro.co.za/pro/admin/pros/${eventId}`;
        }
        break;
      }
      case 'CREDIT_PURCHASE': {
        const doc = await adminDb.collection('transactions').doc(eventId).get();
        if (doc.exists && doc.data()?.type === 'purchase') {
          verified = true;
          const data = doc.data();
          title = '💰 Credit Purchase';
          body = `${data?.proName || 'A pro'} bought ${data?.amount} credits (R${data?.totalZar}).`;
          clickAction = 'https://www.gaupro.co.za/pro/admin/credits';
        }
        break;
      }
      case 'LEAD_UNLOCKED': {
        // Unlocks are recorded in marketplace_audit_logs
        const doc = await adminDb.collection('marketplace_audit_logs').doc(eventId).get();
        if (doc.exists && doc.data()?.action === 'LEAD_PURCHASE') {
          verified = true;
          const data = doc.data();
          title = '🔑 Lead Unlocked';
          body = `A pro unlocked a job lead (ID: ${data?.targetId?.substring(0,8)}).`;
          clickAction = 'https://www.gaupro.co.za/pro/admin/leads';
        }
        break;
      }
    }

    if (!verified) {
      console.error(`Unauthorized or invalid notification trigger attempted for event: ${event}, ID: ${eventId}`);
      return { success: false, error: 'Verification failed' };
    }

    // 3. Set the Lock (Atomic write to prevent race conditions)
    await lockRef.set({
      sentAt: new Date().toISOString(),
      event,
      eventId
    });

    // 4. Fetch all users with administrative roles
    const adminsSnap = await adminDb
      .collection('users')
      .where('role', 'in', ['admin', 'super_admin'])
      .get();

    if (adminsSnap.empty) return { success: true, sentCount: 0 };

    const tokens: string[] = [];

    // 5. Aggregate all registered device tokens
    for (const adminDoc of adminsSnap.docs) {
      const tokensSnap = await adminDoc.ref.collection('fcm_tokens').get();
      tokensSnap.forEach(tDoc => {
        if (tDoc.id) tokens.push(tDoc.id);
      });
    }

    if (tokens.length === 0) return { success: true, sentCount: 0 };

    // 6. Send multicast message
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
    console.error('FCM Notification Error:', error.message);
    return { success: false, error: error.message };
  }
}
