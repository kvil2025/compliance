'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { collection, query, getDocs, doc, setDoc, updateDoc, serverTimestamp, where, orderBy } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { toast } from '@/lib/toast';
import { logCreate, logUpdate, logDelete } from '@/lib/audit';
import { db } from '@/lib/firebase';
import type { Tenant, TenantFormData } from '@/types';

// ✅ 3NF: Tenant and TenantFormData imported from types/index.ts
// Removed denormalized: complianceScore, totalEmployees, activeTrainings, meetingsCount
// These are now calculated via ComplianceService and DashboardService

interface TenantContextType {
    tenants: Tenant[];
    selectedTenant: Tenant | null;
    loading: boolean;
    error: string | null;
    selectTenant: (tenantId: string) => void;
    createTenant: (data: TenantFormData, userId: string) => Promise<Tenant>;
    updateTenant: (tenantId: string, data: Partial<TenantFormData>) => Promise<void>;
    deleteTenant: (tenantId: string) => Promise<void>;
    refreshTenants: () => Promise<void>;
    clearSelection: () => void;
}

// ============================================
// CONTEXT
// ============================================

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Recuperar tenant seleccionado del localStorage
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedTenantId = localStorage.getItem('selectedTenantId');
            if (savedTenantId) {
                const tenant = tenants.find(t => t.id === savedTenantId);
                if (tenant) {
                    setSelectedTenant(tenant);
                }
            }
        }
    }, [tenants]);

    // Cargar tenants de Firestore (con fallback a demo data)
    const refreshTenants = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            if (db) {
                const tenantsRef = collection(db, 'tenants');
                const q = query(tenantsRef, orderBy('name'));
                const snapshot = await getDocs(q);

                if (!snapshot.empty) {
                    const firestoreTenants = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data(),
                        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
                        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
                    })) as Tenant[];
                    setTenants(firestoreTenants);
                } else {
                    setTenants([]);
                }
            }
        } catch (err) {
            console.error('Error fetching tenants:', err);
            setError('Error al cargar las empresas.');
        } finally {
            setLoading(false);
        }
    }, []);

    // Cargar al inicio
    useEffect(() => {
        refreshTenants();
    }, [refreshTenants]);

    const selectTenant = useCallback((tenantId: string) => {
        const tenant = tenants.find(t => t.id === tenantId);
        if (tenant) {
            setSelectedTenant(tenant);
            if (typeof window !== 'undefined') {
                localStorage.setItem('selectedTenantId', tenantId);
            }
        }
    }, [tenants]);

    const clearSelection = useCallback(() => {
        setSelectedTenant(null);
        if (typeof window !== 'undefined') {
            localStorage.removeItem('selectedTenantId');
        }
    }, []);

    const createTenant = useCallback(async (data: TenantFormData, userId: string): Promise<Tenant> => {
        // ✅ FIX: Usar auto-ID de Firestore (no predecible)
        const docRef = doc(collection(db, 'tenants'));
        // ✅ 3NF: No denormalized counters — scores calculated from real data
        const newTenant: Tenant = {
            ...data,
            id: docRef.id,
            createdAt: new Date(),
            createdBy: userId,
            updatedAt: new Date(),
        };

        try {
            if (db) {
                await setDoc(docRef, {
                    ...newTenant,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                });
                // ✅ Audit log
                logCreate(userId, '', 'tenants', docRef.id, docRef.id, `Creó empresa: ${data.name}`);
                toast.success(`Empresa "${data.name}" creada exitosamente`);
            }
        } catch (err) {
            console.error('Error creating tenant:', err);
            toast.error('Error al crear la empresa. Intenta de nuevo.');
            throw err;
        }

        setTenants(prev => [...prev, newTenant]);
        return newTenant;
    }, []);

    const updateTenant = useCallback(async (tenantId: string, data: Partial<TenantFormData>) => {
        try {
            if (db) {
                await updateDoc(doc(db, 'tenants', tenantId), {
                    ...data,
                    updatedAt: serverTimestamp(),
                });
                // ✅ Audit log
                logUpdate('', '', 'tenants', tenantId, tenantId);
                toast.success('Empresa actualizada correctamente');
            }
        } catch (err) {
            console.error('Error updating tenant:', err);
            toast.error('Error al actualizar la empresa. Intenta de nuevo.');
            throw err;
        }

        setTenants(prev =>
            prev.map(t =>
                t.id === tenantId
                    ? { ...t, ...data, updatedAt: new Date() }
                    : t
            )
        );

        if (selectedTenant?.id === tenantId) {
            setSelectedTenant(prev => prev ? { ...prev, ...data, updatedAt: new Date() } : null);
        }
    }, [selectedTenant]);

    const deleteTenant = useCallback(async (tenantId: string) => {
        try {
            // ✅ IM-01: Cascade delete via API Route (firebase-admin borra hijos en orden correcto)
            const firebaseAuth = getAuth();
            const idToken = await firebaseAuth.currentUser?.getIdToken();

            if (!idToken) {
                toast.error('No se pudo autenticar. Cierra sesión e intenta de nuevo.');
                throw new Error('No auth token available');
            }

            const res = await fetch(`/api/tenants/${tenantId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${idToken}`,
                },
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Error al eliminar empresa');
            }

            // ✅ Audit log
            logDelete('', '', 'tenants', tenantId, tenantId);
            toast.success('Empresa y todos sus datos eliminados correctamente');
        } catch (err: any) {
            console.error('Error deleting tenant:', err);
            toast.error(err.message || 'Error al eliminar la empresa.');
            throw err;
        }

        setTenants(prev => prev.filter(t => t.id !== tenantId));
        if (selectedTenant?.id === tenantId) {
            setSelectedTenant(null);
            localStorage.removeItem('selectedTenantId');
        }
    }, [selectedTenant]);


    return (
        <TenantContext.Provider
            value={{
                tenants,
                selectedTenant,
                loading,
                error,
                selectTenant,
                createTenant,
                updateTenant,
                deleteTenant,
                refreshTenants,
                clearSelection,
            }}
        >
            {children}
        </TenantContext.Provider>
    );
}

export function useTenant() {
    const context = useContext(TenantContext);
    if (context === undefined) {
        throw new Error('useTenant must be used within a TenantProvider');
    }
    return context;
}
