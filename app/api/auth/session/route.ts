/**
 * POST /api/auth/session
 *
 * Verifica el Firebase ID token, inyecta Custom Claims (role + tenantId)
 * en el JWT del usuario, y crea una cookie de sesión firmada con HMAC.
 *
 * IM-10: Custom Claims eliminan los double reads de getUserData() en
 * firestore.rules. El role pasa por request.auth.token.role (JWT) en lugar
 * de hacer get(/users/{uid}) en cada regla.
 */

import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { createSignedSession } from '@/lib/session';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
    try {
        const { idToken } = await request.json();

        if (!idToken) {
            return NextResponse.json({ error: 'Missing ID token' }, { status: 400 });
        }

        // 1. Verificar el ID token con Firebase Admin
        const decodedToken = await adminAuth.verifyIdToken(idToken);
        const uid = decodedToken.uid;
        const email = decodedToken.email?.toLowerCase().trim();

        if (!email) {
            return NextResponse.json({ error: 'Token has no email' }, { status: 401 });
        }

        // 2. IM-10: Leer role + tenantId desde authorized_emails (una sola vez al login)
        //    y guardarlos como Custom Claims en el JWT de Firebase.
        //    Desde ese momento, las firestore.rules pueden usar request.auth.token.role
        //    sin hacer ningún read extra a la colección users/.
        let role = decodedToken.role as string | undefined;
        let tenantId = decodedToken.tenantId as string | undefined;

        // Solo re-sincronizar claims si no existen o si el token tiene más de 1h
        const claimsNeedRefresh = !role || !decodedToken.iat ||
            (Date.now() / 1000 - decodedToken.iat) > 3600;

        if (claimsNeedRefresh) {
            try {
                const emailDoc = await adminDb
                    .collection('authorized_emails')
                    .doc(email)
                    .get();

                if (!emailDoc.exists || emailDoc.data()?.active === false) {
                    return NextResponse.json(
                        { error: 'Email not authorized' },
                        { status: 403 }
                    );
                }

                const emailData = emailDoc.data()!;
                role = emailData.role ?? 'user';
                tenantId = emailData.tenantId ?? null;

                // Inyectar claims en el JWT de Firebase (válidos en el siguiente token)
                await adminAuth.setCustomUserClaims(uid, {
                    role,
                    ...(tenantId ? { tenantId } : {}),
                });

                console.log(`[Auth API] Custom claims set for ${email}: role=${role}, tenantId=${tenantId ?? 'none'}`);
            } catch (claimError) {
                // Si falla la sync de claims, loguear pero no bloquear el login
                // Las rules usarán el fallback getUserData() mientras tanto
                console.error('[Auth API] Failed to set custom claims:', claimError);
            }
        }

        // 3. Crear cookie de sesión firmada con HMAC-SHA256
        const session = await createSignedSession(uid);

        cookies().set('__session', session.cookieValue, {
            maxAge: session.maxAge,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        });

        // Eliminar sesión demo si existía
        cookies().delete('demo_session');

        return NextResponse.json({ success: true, uid, role });
    } catch (error) {
        console.error('[Auth API] Error creating session:', error);
        return NextResponse.json({ error: 'Invalid token or unauthorized' }, { status: 401 });
    }
}
