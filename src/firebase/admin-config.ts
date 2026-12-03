import admin from 'firebase-admin';

/**
 * @fileOverview Initializes the Firebase Admin SDK on the server.
 * Uses environment variables for security.
 */

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Replace literal \n in environment variable with actual newlines if needed,
        // though Vercel handles quoted strings well.
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
    console.log('Firebase Admin SDK Initialized');
  } catch (error: any) {
    console.error('Firebase Admin SDK Initialization Error:', error.message);
  }
}

export const adminDb = admin.firestore();
export const adminMessaging = admin.messaging();
export const adminAuth = admin.auth();
