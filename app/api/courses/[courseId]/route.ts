/**
 * DELETE /api/courses/[courseId]
 *
 * Elimina un curso, sus módulos (subcollection) y sus enrollments en cascada.
 * Accesible por admin_client del mismo tenant o super_admin.
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { verifySignedSession } from '@/lib/session';
import { deleteCourseCascade } from '@/lib/cascade-delete';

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

        if (userData.role === 'super_admin') return { uid };

        if (userData.role === 'admin_client' && userData.tenantId === tenantId) {
            return { uid };
        }

        return NextResponse.json({ error: 'Forbidden — insufficient permissions' }, { status: 403 });
    } catch {
        return NextResponse.json({ error: 'Unauthorized — invalid ID token' }, { status: 401 });
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: { courseId: string } }
) {
    const { courseId } = params;

    if (!courseId) {
        return NextResponse.json({ error: 'Missing courseId' }, { status: 400 });
    }

    const courseDoc = await adminDb.collection('courses').doc(courseId).get();
    if (!courseDoc.exists) {
        return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const courseTenantId: string = courseDoc.data()?.tenantId;

    const authResult = await requireTenantAdmin(req, courseTenantId);
    if (authResult instanceof NextResponse) return authResult;

    console.log(`[CASCADE DELETE] Borrado de curso ${courseId} (tenant: ${courseTenantId})`);

    const result = await deleteCourseCascade(courseId);

    if (!result.success) {
        return NextResponse.json(
            { error: 'Partial deletion', details: result },
            { status: 207 }
        );
    }

    return NextResponse.json({
        success: true,
        courseId,
        deleted: result.deleted,
    });
}
