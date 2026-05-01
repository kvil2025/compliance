import { NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase-admin';
import { createSignedSession } from '@/lib/session';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
    try {
        const { idToken } = await request.json();

        if (!idToken) {
            return NextResponse.json({ error: 'Missing ID token' }, { status: 400 });
        }

        // Verify the ID token using Firebase Admin
        const decodedToken = await adminAuth.verifyIdToken(idToken);
        const uid = decodedToken.uid;

        // Create a signed session cookie
        const session = await createSignedSession(uid);

        // Set the cookie
        cookies().set('__session', session.cookieValue, {
            maxAge: session.maxAge,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        });

        // Delete any existing demo_session
        cookies().delete('demo_session');

        return NextResponse.json({ success: true, uid });
    } catch (error) {
        console.error('[Auth API] Error creating session:', error);
        return NextResponse.json({ error: 'Invalid token or unauthorized' }, { status: 401 });
    }
}
