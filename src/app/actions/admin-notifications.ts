'use server';

import { getAdminMessaging, getAdminDb } from '@/firebase/admin-config';
import admin from 'firebase-admin';

/**
 * @fileOverview Server action to broadcast push notifications to admins.
 * Uses lazy-loaded admin services and handles internal serialization.
 */

type NotificationEvent = 
  | 'LEAD_CREATED' 
  | 'PRO_REGISTERED' 
  | 'CREDIT_PURCHASE' 
  | 'LEAD_UNLOCKED';

interface NotificationInput {
  event: NotificationEvent;
  eventId: string;
}

export async function notifyAdmins(input: NotificationInput) {
  const { event, eventId } = input;
  const adminDb = getAdminDb();
  const adminMessaging = getAdminMessaging();
  const FieldValue = admin.firestore.FieldValue;

  try {
    const lockRef = adminDb.collection('admin_notification_locks').doc(eventId);
    const now = Date.now();
    const fiveMinutesAgo = now - (5 * 60 * 1000);

    const result = await adminDb.runTransaction(async (transaction) => {
      const lockSnap = await transaction.get(lockRef);
      
      if (lockSnap.exists && lockSnap.data()?.status === 'SUCCESS') {
        return { success: true, message: 'Already notified' };
      }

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

      const adminsSnap = await adminDb
        .collection('users')
        .where('role', 'in', ['admin', 'super_admin'])
        .get();

      if (adminsSnap.empty) return { success: true, sentCount: 0 };

      const tokenMap: Record<string, string> = {}; 
      for (const adminDoc of adminsSnap.docs) {
        const tokensSnap = await adminDoc.ref.collection('fcm_tokens').get();
        tokensSnap.forEach(tDoc => {
          tokenMap[tDoc.id] = tDoc.ref.path;
        });
      }

      const tokens = Object.keys(tokenMap);
      if (tokens.length === 0) return { success: true, sentCount: 0 };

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
