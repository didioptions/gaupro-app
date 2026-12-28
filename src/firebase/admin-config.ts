import admin from 'firebase-admin';

/**
 * @fileOverview Manages the initialization of the Firebase Admin SDK.
 * Uses a lazy initialization pattern to prevent top-level execution errors.
 */

function getAdminApp() {
  if (!admin.apps.length) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    } catch (error: any) {
      console.error('Firebase Admin SDK Initialization Error:', error.message);
      throw error;
    }
  }
  return admin.app();
}

export const getAdminDb = () => {
  getAdminApp();
  return admin.firestore();
};

export const getAdminMessaging = () => {
  getAdminApp();
  return admin.messaging();
};

export const getAdminAuth = () => {
  getAdminApp();
  return admin.auth();
};
