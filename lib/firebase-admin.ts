import * as admin from 'firebase-admin';

if (!admin.apps.length) {
    try {
        // Try to initialize with specific credentials if provided
        if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
            admin.initializeApp({
                credential: admin.credential.cert({
                    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                    // Handle newlines in private key if loaded from Vercel env
                    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                }),
            });
        } else {
            // Fallback to default application credentials (e.g., local with GOOGLE_APPLICATION_CREDENTIALS)
            // or Cloud Run where it works automatically
            admin.initializeApp({
                projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
            });
        }
        console.log('[Firebase Admin] Initialized successfully.');
    } catch (error) {
        console.error('[Firebase Admin] Initialization error:', error);
    }
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
