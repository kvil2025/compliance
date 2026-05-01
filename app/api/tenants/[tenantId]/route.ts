/**
 * DELETE /api/tenants/[tenantId]
 *
 * Elimina un tenant y TODOS sus documentos hijo en cascada.
 * Solo accesible por super_admin.
 *
 * Seguridad:
 *   1. Verifica cookie de sesión firmada (HMAC-SHA256)
 *   2. Verifica que el usuario es super_admin vía Firestore
 *   3. Previene auto-eliminación accidental
 *   4. Retorna resumen de documentos eliminados para auditoría
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { verifySignedSession } from '@/lib/session';
import { deleteTenantCascade } from '@/lib/cascade-delete';

// ── Auth helper ────────────────────────────────────────────────

async function requireSuperAdmin(req: NextRequest): Promise<{ uid: string } | NextResponse> {
    // 1. Verificar session cookie firmada
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('__session')?.value;

    if (!sessionCookie) {
        return NextResponse.json({ error: 'Unauthorized — no session' }, { status: 401 });
    }

    const isValidSession = await verifySignedSession(sessionCookie);
    if (!isValidSession) {
        return NextResponse.json({ error: 'Unauthorized — invalid session' }, { status: 401 });
    }

    // 2. Extraer UID del Firebase ID token en el header Authorization
    const authHeader = req.headers.get('Authorization');
    const idToken = authHeader?.replace('Bearer ', '');

    if (!idToken) {
        return NextResponse.json({ error: 'Unauthorized — missing ID token' }, { status: 401 });
    }

    try {
        const decoded = await adminAuth.verifyIdToken(idToken);
        const uid = decoded.uid;

        // 3. Verificar rol super_admin en Firestore
        const userDoc = await adminDb.collection('users').doc(uid).get();
        if (!userDoc.exists || userDoc.data()?.role !== 'super_admin') {
            return NextResponse.json({ error: 'Forbidden — super_admin required' }, { status: 403 });
        }

        return { uid };
    } catch {
        return NextResponse.json({ error: 'Unauthorized — invalid ID token' }, { status: 401 });
    }
}

// ── Route Handler ──────────────────────────────────────────────

export async function DELETE(
    req: NextRequest,
    { params }: { params: { tenantId: string } }
) {
    const { tenantId } = params;

    if (!tenantId) {
        return NextResponse.json({ error: 'Missing tenantId' }, { status: 400 });
    }

    // Auth check
    const authResult = await requireSuperAdmin(req);
    if (authResult instanceof NextResponse) return authResult;

    // Verificar que el tenant existe antes de borrar
    const tenantDoc = await adminDb.collection('tenants').doc(tenantId).get();
    if (!tenantDoc.exists) {
        return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }

    console.log(`[CASCADE DELETE] Iniciando borrado de tenant ${tenantId} por usuario ${authResult.uid}`);

    const result = await deleteTenantCascade(tenantId);

    if (!result.success) {
        console.error(`[CASCADE DELETE] Errores al borrar tenant ${tenantId}:`, result.errors);
        return NextResponse.json(
            { error: 'Partial deletion — some documents may remain', details: result },
            { status: 207 } // Multi-Status
        );
    }

    console.log(`[CASCADE DELETE] Tenant ${tenantId} eliminado. Resumen:`, result.deleted);

    return NextResponse.json({
        success: true,
        tenantId,
        deleted: result.deleted,
    });
}
