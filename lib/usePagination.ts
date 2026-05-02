/**
 * ═══════════════════════════════════════════════════════════════
 * usePagination — Hook genérico para paginación Firestore
 *
 * Implementa el patrón startAfter cursor para listas paginadas.
 * Compatible con cualquier colección que exponga un `listPaginated()`
 * con la firma: (tenantId, pageSize, cursor) → { items, nextCursor, hasMore }
 *
 * ME-07: Paginación en listas (startAfter)
 *
 * Ejemplo de uso:
 *   const { items, loading, hasMore, loadMore, reset } = usePaginatedMeetings(tenantId, 10, filterStatus);
 * ═══════════════════════════════════════════════════════════════
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { MeetingService } from '@/lib/firestore-services';
import type { Meeting, MeetingStatus } from '@/types';

// ── Type helpers ───────────────────────────────────────────────

type Cursor = QueryDocumentSnapshot<DocumentData> | null;

// ── Generic Paginator State ────────────────────────────────────

interface PaginationState<T> {
    items: T[];
    loading: boolean;
    loadingMore: boolean;
    hasMore: boolean;
    error: string | null;
}

// ── usePaginatedMeetings ───────────────────────────────────────

export interface UsePaginatedMeetingsReturn {
    meetings: Meeting[];
    loading: boolean;
    loadingMore: boolean;
    hasMore: boolean;
    error: string | null;
    loadMore: () => void;
    reset: () => void;
}

/**
 * Hook para listar meetings paginados con startAfter cursor.
 *
 * @param tenantId  ID del tenant activo
 * @param pageSize  Reuniones por página (default 10)
 * @param status    Filtro opcional por estado
 */
export function usePaginatedMeetings(
    tenantId: string | undefined,
    pageSize = 10,
    status?: MeetingStatus
): UsePaginatedMeetingsReturn {
    const [state, setState] = useState<PaginationState<Meeting>>({
        items: [],
        loading: true,
        loadingMore: false,
        hasMore: false,
        error: null,
    });

    const cursorRef = useRef<Cursor>(null);
    // Track current request to avoid race conditions
    const requestRef = useRef(0);

    const fetchPage = useCallback(async (isLoadMore = false) => {
        if (!tenantId) return;

        const requestId = ++requestRef.current;

        setState(prev => ({
            ...prev,
            loading: !isLoadMore,
            loadingMore: isLoadMore,
            error: null,
        }));

        try {
            const cursor = isLoadMore ? cursorRef.current : null;
            const result = await MeetingService.listPaginated(tenantId, pageSize, cursor, status);

            // Ignore stale responses
            if (requestId !== requestRef.current) return;

            cursorRef.current = result.nextCursor;

            setState(prev => ({
                items: isLoadMore ? [...prev.items, ...result.items] : result.items,
                loading: false,
                loadingMore: false,
                hasMore: result.hasMore,
                error: null,
            }));
        } catch (err: any) {
            if (requestId !== requestRef.current) return;
            console.error('[usePaginatedMeetings] Error fetching:', err);
            setState(prev => ({
                ...prev,
                loading: false,
                loadingMore: false,
                error: 'Error al cargar reuniones. Intenta de nuevo.',
            }));
        }
    }, [tenantId, pageSize, status]);

    // Reset cuando cambia el tenant o el filtro
    const reset = useCallback(() => {
        cursorRef.current = null;
        fetchPage(false);
    }, [fetchPage]);

    useEffect(() => {
        cursorRef.current = null;
        fetchPage(false);
    }, [tenantId, status]); // eslint-disable-line react-hooks/exhaustive-deps

    const loadMore = useCallback(() => {
        if (!state.hasMore || state.loadingMore || state.loading) return;
        fetchPage(true);
    }, [state.hasMore, state.loadingMore, state.loading, fetchPage]);

    return {
        meetings: state.items,
        loading: state.loading,
        loadingMore: state.loadingMore,
        hasMore: state.hasMore,
        error: state.error,
        loadMore,
        reset,
    };
}
