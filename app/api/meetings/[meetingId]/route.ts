/**
 * DELETE /api/meetings/[meetingId]
 *
 * Elimina una reunión y todas sus tasks relacionadas en cascada.
 * Accesible por admin_client del mismo tenant o super_admin.
 *
 * Seguridad:
 *   1. Verifica cookie de sesión firmada (HMAC-SHA256)
 *   2. Verifica que el usuario pertenece al mismo tenant que el meeting
 *   3. Retorna resumen de documentos eliminados para auditoría
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { verifySignedSession } from '@/lib/session';
import { deleteMeetingCascade } from '@/lib/cascade-delete';

// ── Auth helper ────────────────────────────────────────────────

async function requireTenantAdmin(
    req: NextRequest,
    tenantId: string
): Promise<{ uid: string } | NextResponse> {
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('__session')?.value;

    if (!sessionCookie) {
        return NextResponse.json({ error: 'Unauthorized — no session' }, { status: 401 });
    }

    const isValidSession = await verifySignedSession(sessionCookie);
    if (!isValidSession) {
        return NextResponse.json({ error: 'Unauthorized — invalid session' }, { status: 401 });
    }

    const authHeader = req.headers.get('Authorization');
    const idToken = authHeader?.replace('Bearer ', '');

    if (!idToken) {
        return NextResponse.json({ error: 'Unauthorized — missing ID token' }, { status: 401 });
    }

    try {
        const decoded = await adminAuth.verifyIdToken(idToken);
        const uid = decoded.uid;

        const userDoc = await adminDb.collection('users').doc(uid).get();
        const userData = userDoc.data();

        if (!userDoc.exists || !userData) {
            return NextResponse.json({ error: 'User not found' }, { status: 403 });
        }

        // super_admin puede borrar cualquier meeting
        if (userData.role === 'super_admin') return { uid };

        // admin_client solo puede borrar meetings de su propio tenant
        if (
            userData.role === 'admin_client' &&
            userData.tenantId === tenantId
        ) {
            return { uid };
        }

        return NextResponse.json({ error: 'Forbidden — insufficient permissions' }, { status: 403 });
    } catch {
        return NextResponse.json({ error: 'Unauthorized — invalid ID token' }, { status: 401 });
    }
}

// ── Route Handler ──────────────────────────────────────────────

export async function DELETE(
    req: NextRequest,
    { params }: { params: { meetingId: string } }
) {
    const { meetingId } = params;

    if (!meetingId) {
        return NextResponse.json({ error: 'Missing meetingId' }, { status: 400 });
    }

    // Obtener el tenantId del meeting para la auth check
    const meetingDoc = await adminDb.collection('meetings').doc(meetingId).get();
    if (!meetingDoc.exists) {
        return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });
    }

    const meetingTenantId: string = meetingDoc.data()?.tenantId;

    // Auth check
    const authResult = await requireTenantAdmin(req, meetingTenantId);
    if (authResult instanceof NextResponse) return authResult;

    console.log(`[CASCADE DELETE] Borrado de meeting ${meetingId} (tenant: ${meetingTenantId})`);

    const result = await deleteMeetingCascade(meetingId);

    if (!result.success) {
        console.error(`[CASCADE DELETE] Errores al borrar meeting ${meetingId}:`, result.errors);
        return NextResponse.json(
            { error: 'Partial deletion', details: result },
            { status: 207 }
        );
    }

    return NextResponse.json({
        success: true,
        meetingId,
        deleted: result.deleted,
    });
}
