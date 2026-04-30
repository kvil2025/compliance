/**
 * 🔒 AUDIT LOG SERVICE
 * Sistema de trazabilidad inmutable para Compliance Pro.
 *
 * Registra quién hizo qué, cuándo y en qué documento.
 * Los logs son INMUTABLES en Firestore (no se pueden editar ni borrar).
 *
 * Uso:
 *   import { logAudit } from '@/lib/audit';
 *   await logAudit({ userId, action: 'CREATE', collection: 'meetings', documentId: 'x', tenantId });
 */

import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// ═══════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════

export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'READ' | 'LOGIN' | 'LOGOUT' | 'EXPORT' | 'UPLOAD';

export interface AuditLogEntry {
    /** UID del usuario que realizó la acción */
    userId: string;
    /** Email del usuario (para referencia rápida) */
    userEmail: string;
    /** Tipo de acción realizada */
    action: AuditAction;
    /** Colección de Firestore afectada */
    collectionName: string;
    /** ID del documento afectado */
    documentId: string;
    /** ID del tenant al que pertenece el documento */
    tenantId: string;
    /** Descripción legible de la acción */
    description?: string;
    /** Campos que cambiaron (para UPDATE) */
    changes?: Record<string, { before: unknown; after: unknown }>;
    /** Metadata adicional */
    metadata?: Record<string, unknown>;
}

// ═══════════════════════════════════════════════════════
// LOG FUNCTION
// ═══════════════════════════════════════════════════════

/**
 * Registra un evento de auditoría en Firestore.
 * El log es INMUTABLE — la regla de Firestore no permite update/delete.
 *
 * @param entry - Datos del evento a registrar
 * @returns ID del documento creado, o null si falla
 */
export async function logAudit(entry: AuditLogEntry): Promise<string | null> {
    try {
        const docRef = await addDoc(collection(db, 'audit_logs'), {
            ...entry,
            timestamp: serverTimestamp(),
            // Metadata del entorno
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'server',
            source: 'web-client',
        });
        return docRef.id;
    } catch (error) {
        // Silent fail — el audit log no debe bloquear la operación principal
        console.error('[AUDIT] Error writing audit log:', error);
        return null;
    }
}

// ═══════════════════════════════════════════════════════
// CONVENIENCE WRAPPERS
// ═══════════════════════════════════════════════════════

export async function logCreate(
    userId: string,
    userEmail: string,
    collectionName: string,
    documentId: string,
    tenantId: string,
    description?: string,
) {
    return logAudit({
        userId,
        userEmail,
        action: 'CREATE',
        collectionName,
        documentId,
        tenantId,
        description: description || `Creó documento en ${collectionName}`,
    });
}

export async function logUpdate(
    userId: string,
    userEmail: string,
    collectionName: string,
    documentId: string,
    tenantId: string,
    changes?: Record<string, { before: unknown; after: unknown }>,
) {
    return logAudit({
        userId,
        userEmail,
        action: 'UPDATE',
        collectionName,
        documentId,
        tenantId,
        description: `Actualizó documento en ${collectionName}`,
        changes,
    });
}

export async function logDelete(
    userId: string,
    userEmail: string,
    collectionName: string,
    documentId: string,
    tenantId: string,
) {
    return logAudit({
        userId,
        userEmail,
        action: 'DELETE',
        collectionName,
        documentId,
        tenantId,
        description: `Eliminó documento de ${collectionName}`,
    });
}

export async function logExport(
    userId: string,
    userEmail: string,
    exportType: string,
    tenantId: string,
    metadata?: Record<string, unknown>,
) {
    return logAudit({
        userId,
        userEmail,
        action: 'EXPORT',
        collectionName: 'exports',
        documentId: `export-${Date.now()}`,
        tenantId,
        description: `Exportó ${exportType}`,
        metadata,
    });
}
