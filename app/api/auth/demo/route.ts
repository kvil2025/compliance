import { NextResponse } from 'next/server';
import { createSignedSession } from '@/lib/session';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
    try {
        // Create a random pseudo-UID for the demo session
        const demoUid = 'demo-' + crypto.randomUUID();

        // Create a signed session cookie
        const session = await createSignedSession(demoUid);

        // Set the demo_session cookie
        cookies().set('demo_session', session.cookieValue, {
            maxAge: session.maxAge,
            httpOnly: true, // Secure! Client side JS cannot read it
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        });

        // Delete any existing __session
        cookies().delete('__session');

        return NextResponse.json({ success: true, uid: demoUid });
    } catch (error) {
        console.error('[Demo Auth API] Error creating session:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
