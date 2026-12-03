'use server';

import { adminMessaging, adminDb } from '@/firebase/admin-config';
import { FieldValue } from 'firebase-admin/firestore';

/**
 * @fileOverview Hardened server action to broadcast push notifications to admins.
 * Uses atomic transactions, event verification, and token cleanup.
 */

type NotificationEvent = 
  | 'LEAD_CREATED' 
  | 'PRO_REGISTERED' 
  | 'CREDIT_PURCHASE' 
  | 'LEAD_UNLOCKED';

interface NotificationInput {
  event: NotificationEvent;
  eventId: string; // The ID of the document that triggered this
}

/**
 * Broadcasts a notification to authorized administrators.
 * Implements atomic idempotency and database-backed verification.
 */
export async function notifyAdmins(input: NotificationInput) {
  const { event, eventId } = input;

  try {
    const lockRef = adminDb.collection('admin_notification_locks').doc(eventId);
    const now = Date.now();
    const fiveMinutesAgo = now - (5 * 60 * 1000);

    // Perform verification and dispatch inside a single transaction flow
    const result = await adminDb.runTransaction(async (transaction) => {
      const lockSnap = await transaction.get(lockRef);
      
      // 1. Idempotency Check
      if (lockSnap.exists && lockSnap.data()?.status === 'SUCCESS') {
        return { success: true, message: 'Already notified' };
      }

      // 2. Event Verification (Fetch actual record using Admin SDK)
      let verified = false;
      let title = '';
      let body = '';
      let clickAction = 'https://www.gaupro.co.za/pro/admin';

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
          if (doc.exists) {
            const data = doc.data();
            const createdAt = data?.createdAt?.toDate().getTime() || 0;
            if (data?.role === 'pro' && createdAt > fiveMinutesAgo) {
              verified = true;
              title = '🆕 New Pro Registered';
              body = `${data?.fullName || 'A new professional'} has joined GauPro.`;
              clickAction = `https://www.gaupro.co.za/pro/admin/pros/${eventId}`;
            }
          }
          break;
        }
        case 'CREDIT_PURCHASE': {
          const doc = await adminDb.collection('transactions').doc(eventId).get();
          if (doc.exists) {
            const data = doc.data();
            const ts = data?.timestamp ? new Date(data.timestamp).getTime() : 0;
            if (data?.type === 'purchase' && ts > fiveMinutesAgo) {
              verified = true;
              title = '💰 Credit Purchase';
              body = `${data?.proName || 'A pro'} bought ${data?.amount} credits (R${data?.totalZar}).`;
              clickAction = `https://www.gaupro.co.za/pro/admin/credits`;
            }
          }
          break;
        }
        case 'LEAD_UNLOCKED': {
          const doc = await adminDb.collection('marketplace_audit_logs').doc(eventId).get();
          if (doc.exists) {
            const data = doc.data();
            const ts = data?.timestamp?.toDate().getTime() || 0;
            if (data?.action === 'LEAD_PURCHASE' && ts > fiveMinutesAgo) {
              verified = true;
              title = '🔑 Lead Unlocked';
              body = `A pro unlocked a job lead (ID: ${data?.targetId?.substring(0,8)}).`;
              clickAction = `https://www.gaupro.co.za/pro/admin/operations`;
            }
          }
          break;
        }
      }

      if (!verified) throw new Error('Event verification failed or expired');

      // 3. Fetch Admin Tokens
      const adminsSnap = await adminDb
        .collection('users')
        .where('role', 'in', ['admin', 'super_admin'])
        .get();

      if (adminsSnap.empty) return { success: true, sentCount: 0 };

      // Map tokens to their owner's path for easy cleanup
      const tokenMap: Record<string, string> = {}; 
      for (const adminDoc of adminsSnap.docs) {
        const tokensSnap = await adminDoc.ref.collection('fcm_tokens').get();
        tokensSnap.forEach(tDoc => {
          tokenMap[tDoc.id] = tDoc.ref.path;
        });
      }

      const tokens = Object.keys(tokenMap);
      if (tokens.length === 0) return { success: true, sentCount: 0 };

      // 4. Dispatch FCM Multicast
      const message = {
        notification: { title, body },
        webpush: {
          notification: {
            icon: '/icon.png',
            click_action: clickAction,
            requireInteraction: true
          },
        },
        tokens,
      };

      const response = await adminMessaging.sendEachForMulticast(message);

      // 5. Cleanup Invalid Tokens
      const cleanupPromises: Promise<any>[] = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          const error = resp.error as any;
          if (
            error?.code === 'messaging/invalid-registration-token' ||
            error?.code === 'messaging/registration-token-not-registered'
          ) {
            const tokenToDelete = tokens[idx];
            cleanupPromises.push(adminDb.doc(tokenMap[tokenToDelete]).delete());
          }
        }
      });
      await Promise.all(cleanupPromises);

      // 6. Finalize Lock if at least one attempt was successful
      if (response.successCount > 0) {
        transaction.set(lockRef, {
          status: 'SUCCESS',
          sentAt: FieldValue.serverTimestamp(),
          event,
          recipientCount: response.successCount
        });
      }

      return { success: true, sentCount: response.successCount };
    });

    return result;
  } catch (error: any) {
    console.error('Hardened Notification Error:', error.message);
    return { success: false, error: error.message };
  }
}
