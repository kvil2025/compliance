import { useState, useCallback, useRef } from 'react';
import {
    collection,
    query,
    where,
    orderBy,
    limit,
    startAfter,
    getDocs,
    DocumentData,
    QueryConstraint,
    QueryDocumentSnapshot,
    getCountFromServer,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

/**
 * 🔧 ME-07: Reusable Firestore Cursor-Based Pagination Hook
 *
 * Replaces offset-based pagination (which doesn't scale in Firestore)
 * with cursor-based pagination using startAfter().
 *
 * Usage:
 * ```tsx
 * const { items, loading, hasMore, loadMore, refresh } = useFirestorePagination({
 *     collectionName: 'meetings',
 *     tenantId: selectedTenant.id,
 *     orderByField: 'createdAt',
 *     pageSize: 10,
 * });
 * ```
 */

interface UseFirestorePaginationOptions {
    /** Firestore collection name */
    collectionName: string;
    /** Tenant ID for multi-tenant filtering */
    tenantId: string;
    /** Field to order by */
    orderByField: string;
    /** Order direction */
    orderDirection?: 'asc' | 'desc';
    /** Number of items per page */
    pageSize?: number;
    /** Additional query constraints */
    extraConstraints?: QueryConstraint[];
    /** Whether to fetch automatically on mount */
    autoFetch?: boolean;
}

interface UseFirestorePaginationResult<T> {
    /** Current loaded items */
    items: T[];
    /** Whether initial load is in progress */
    loading: boolean;
    /** Whether more pages are loading */
    loadingMore: boolean;
    /** Whether there are more items to load */
    hasMore: boolean;
    /** Total count of items (fetched once) */
    totalCount: number | null;
    /** Load the next page */
    loadMore: () => Promise<void>;
    /** Refresh from the beginning */
    refresh: () => Promise<void>;
    /** Error message if any */
    error: string | null;
}

export function useFirestorePagination<T extends DocumentData>(
    options: UseFirestorePaginationOptions
): UseFirestorePaginationResult<T> {
    const {
        collectionName,
        tenantId,
        orderByField,
        orderDirection = 'desc',
        pageSize = 10,
        extraConstraints = [],
    } = options;

    const [items, setItems] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [totalCount, setTotalCount] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Keep track of the last document for cursor pagination
    const lastDocRef = useRef<QueryDocumentSnapshot | null>(null);

    const fetchPage = useCallback(async (isRefresh = false) => {
        if (!tenantId) return;

        try {
            if (isRefresh) {
                setLoading(true);
                lastDocRef.current = null;
            } else {
                setLoadingMore(true);
            }

            setError(null);

            // Build query constraints
            const constraints: QueryConstraint[] = [
                where('tenantId', '==', tenantId),
                orderBy(orderByField, orderDirection),
                limit(pageSize + 1), // Fetch one extra to check if there are more
                ...extraConstraints,
            ];

            // Add cursor for subsequent pages
            if (lastDocRef.current && !isRefresh) {
                constraints.push(startAfter(lastDocRef.current));
            }

            const q = query(collection(db, collectionName), ...constraints);
            const snapshot = await getDocs(q);

            const docs = snapshot.docs;
            const fetchedItems = docs.slice(0, pageSize).map(doc => ({
                id: doc.id,
                ...doc.data(),
            })) as unknown as T[];

            // Check if there are more items
            const moreAvailable = docs.length > pageSize;
            setHasMore(moreAvailable);

            // Update cursor to last fetched document
            if (fetchedItems.length > 0) {
                lastDocRef.current = docs[Math.min(docs.length - 1, pageSize - 1)];
            }

            if (isRefresh) {
                setItems(fetchedItems);

                // Fetch total count only on refresh (expensive operation)
                try {
                    const countQuery = query(
                        collection(db, collectionName),
                        where('tenantId', '==', tenantId)
                    );
                    const countSnapshot = await getCountFromServer(countQuery);
                    setTotalCount(countSnapshot.data().count);
                } catch {
                    // Count is optional, don't fail the whole operation
                }
            } else {
                setItems(prev => [...prev, ...fetchedItems]);
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Error al cargar datos';
            setError(message);
            console.error(`[PAGINATION] Error fetching ${collectionName}:`, err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [tenantId, collectionName, orderByField, orderDirection, pageSize, extraConstraints]);

    const loadMore = useCallback(async () => {
        if (loadingMore || !hasMore) return;
        await fetchPage(false);
    }, [fetchPage, loadingMore, hasMore]);

    const refresh = useCallback(async () => {
        await fetchPage(true);
    }, [fetchPage]);

    return {
        items,
        loading,
        loadingMore,
        hasMore,
        totalCount,
        loadMore,
        refresh,
        error,
    };
}
