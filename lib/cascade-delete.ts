/**
 * ═══════════════════════════════════════════════════════════════
 * CASCADE DELETE — Server-side batch deletion using firebase-admin
 *
 * Garantiza integridad referencial al eliminar entidades padre.
 * Usa Admin SDK para bypassear Firestore Rules (sólo llamado desde
 * API Routes server-side, que ya verifican autenticación).
 *
 * Grafo de dependencias:
 *   tenant → meetings → tasks (meetingId)
 *          → tasks (sin meetingId)
 *          → trainings → trainings/participants (subcollection)
 *          → risks
 *          → courses → courses/modules (subcollection)
 *          → enrollments
 *          → compliance_snapshots
 *          → onboarding_checklists
 *          → reports
 *          → certificates
 *          → notifications
 *
 *   meeting → tasks (meetingId)
 *
 *   course → courses/modules (subcollection)
 *          → enrollments (courseId)
 * ═══════════════════════════════════════════════════════════════
 */

import { adminDb } from '@/lib/firebase-admin';
import type { DocumentReference, Query, WriteBatch } from 'firebase-admin/firestore';

// ── Types ──────────────────────────────────────────────────────

export interface CascadeResult {
    success: boolean;
    deleted: Record<string, number>;
    errors: string[];
}

// ── Helpers ────────────────────────────────────────────────────

/**
 * Firestore sólo acepta hasta 500 operaciones por batch.
 * Esta función divide el borrado en chunks de 500.
 */
async function batchDeleteQuery(q: Query): Promise<number> {
    const CHUNK_SIZE = 500;
    let totalDeleted = 0;

    while (true) {
        const snapshot = await q.limit(CHUNK_SIZE).get();
        if (snapshot.empty) break;

        const batch: WriteBatch = adminDb.batch();
        snapshot.docs.forEach(d => batch.delete(d.ref));
        await batch.commit();

        totalDeleted += snapshot.size;

        // Si hubo menos docs que el chunk, terminamos
        if (snapshot.size < CHUNK_SIZE) break;
    }

    return totalDeleted;
}

/**
 * Borra todos los documentos de una subcollection de forma recursiva.
 * Necesario porque Firestore no borra subcollections automáticamente.
 */
async function deleteSubcollection(parentRef: DocumentReference, subcollectionName: string): Promise<number> {
    const subRef = parentRef.collection(subcollectionName);
    return batchDeleteQuery(subRef as unknown as Query);
}

// ── Cascade Delete: Tenant ─────────────────────────────────────

/**
 * Elimina un tenant y TODOS sus documentos hijo en cascada.
 * Orden de borrado: hijos primero, padre al final.
 */
export async function deleteTenantCascade(tenantId: string): Promise<CascadeResult> {
    const deleted: Record<string, number> = {};
    const errors: string[] = [];

    const byTenant = (col: string) =>
        adminDb.collection(col).where('tenantId', '==', tenantId) as Query;

    try {
        // 1. Borrar tasks que están ligadas a meetings del tenant
        //    (primero por si alguna no tiene meetingId)
        deleted.tasks = await batchDeleteQuery(byTenant('tasks'));
    } catch (e: any) {
        errors.push(`tasks: ${e.message}`);
    }

    try {
        // 2. Borrar trainings + subcollections de participants
        const trainingsSnap = await byTenant('trainings').get();
        let trainingCount = 0;
        let participantCount = 0;

        if (!trainingsSnap.empty) {
            for (const trainingDoc of trainingsSnap.docs) {
                participantCount += await deleteSubcollection(trainingDoc.ref, 'participants');
            }
            const batch: WriteBatch = adminDb.batch();
            trainingsSnap.docs.forEach(d => batch.delete(d.ref));
            await batch.commit();
            trainingCount = trainingsSnap.size;
        }
        deleted.trainings = trainingCount;
        deleted['trainings.participants'] = participantCount;
    } catch (e: any) {
        errors.push(`trainings: ${e.message}`);
    }

    try {
        // 3. Borrar meetings (después de sus tasks)
        deleted.meetings = await batchDeleteQuery(byTenant('meetings'));
    } catch (e: any) {
        errors.push(`meetings: ${e.message}`);
    }

    try {
        // 4. Borrar risks
        deleted.risks = await batchDeleteQuery(byTenant('risks'));
    } catch (e: any) {
        errors.push(`risks: ${e.message}`);
    }

    try {
        // 5. Borrar courses + subcollections de modules
        const coursesSnap = await byTenant('courses').get();
        let courseCount = 0;
        let moduleCount = 0;

        if (!coursesSnap.empty) {
            for (const courseDoc of coursesSnap.docs) {
                moduleCount += await deleteSubcollection(courseDoc.ref, 'modules');
            }
            const batch: WriteBatch = adminDb.batch();
            coursesSnap.docs.forEach(d => batch.delete(d.ref));
            await batch.commit();
            courseCount = coursesSnap.size;
        }
        deleted.courses = courseCount;
        deleted['courses.modules'] = moduleCount;
    } catch (e: any) {
        errors.push(`courses: ${e.message}`);
    }

    try {
        // 6. Borrar enrollments (apuntaban a courses del tenant)
        deleted.enrollments = await batchDeleteQuery(byTenant('enrollments'));
    } catch (e: any) {
        errors.push(`enrollments: ${e.message}`);
    }

    try {
        // 7. Borrar compliance_snapshots
        deleted.compliance_snapshots = await batchDeleteQuery(byTenant('compliance_snapshots'));
    } catch (e: any) {
        errors.push(`compliance_snapshots: ${e.message}`);
    }

    try {
        // 8. Borrar onboarding_checklists
        deleted.onboarding_checklists = await batchDeleteQuery(byTenant('onboarding_checklists'));
    } catch (e: any) {
        errors.push(`onboarding_checklists: ${e.message}`);
    }

    try {
        // 9. Borrar reports
        deleted.reports = await batchDeleteQuery(byTenant('reports'));
    } catch (e: any) {
        errors.push(`reports: ${e.message}`);
    }

    try {
        // 10. Borrar certificates
        deleted.certificates = await batchDeleteQuery(byTenant('certificates'));
    } catch (e: any) {
        errors.push(`certificates: ${e.message}`);
    }

    try {
        // 11. Borrar notifications del tenant (via userId lookup no es posible directamente,
        //     así que filtramos por tenantId si el campo existe)
        deleted.notifications = await batchDeleteQuery(
            adminDb.collection('notifications').where('tenantId', '==', tenantId) as Query
        );
    } catch {
        // notifications puede no tener tenantId — no es crítico
        deleted.notifications = 0;
    }

    try {
        // 12. Por último: el tenant mismo
        await adminDb.collection('tenants').doc(tenantId).delete();
        deleted.tenant = 1;
    } catch (e: any) {
        errors.push(`tenant: ${e.message}`);
    }

    return {
        success: errors.length === 0,
        deleted,
        errors,
    };
}

// ── Cascade Delete: Meeting ────────────────────────────────────

/**
 * Elimina una reunión y todas sus tasks relacionadas.
 */
export async function deleteMeetingCascade(meetingId: string): Promise<CascadeResult> {
    const deleted: Record<string, number> = {};
    const errors: string[] = [];

    try {
        // 1. Borrar tasks ligadas a este meeting
        deleted.tasks = await batchDeleteQuery(
            adminDb.collection('tasks').where('meetingId', '==', meetingId) as Query
        );
    } catch (e: any) {
        errors.push(`tasks: ${e.message}`);
    }

    try {
        // 2. Borrar el meeting
        await adminDb.collection('meetings').doc(meetingId).delete();
        deleted.meeting = 1;
    } catch (e: any) {
        errors.push(`meeting: ${e.message}`);
    }

    return { success: errors.length === 0, deleted, errors };
}

// ── Cascade Delete: Course ─────────────────────────────────────

/**
 * Elimina un curso, sus módulos (subcollection) y sus enrollments.
 */
export async function deleteCourseCascade(courseId: string): Promise<CascadeResult> {
    const deleted: Record<string, number> = {};
    const errors: string[] = [];

    try {
        // 1. Borrar módulos (subcollection)
        const courseRef = adminDb.collection('courses').doc(courseId);
        deleted['modules'] = await deleteSubcollection(courseRef, 'modules');
    } catch (e: any) {
        errors.push(`modules: ${e.message}`);
    }

    try {
        // 2. Borrar enrollments de este curso
        deleted.enrollments = await batchDeleteQuery(
            adminDb.collection('enrollments').where('courseId', '==', courseId) as Query
        );
    } catch (e: any) {
        errors.push(`enrollments: ${e.message}`);
    }

    try {
        // 3. Borrar el curso
        await adminDb.collection('courses').doc(courseId).delete();
        deleted.course = 1;
    } catch (e: any) {
        errors.push(`course: ${e.message}`);
    }

    return { success: errors.length === 0, deleted, errors };
}
