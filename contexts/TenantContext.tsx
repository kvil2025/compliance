'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { collection, query, getDocs, doc, setDoc, updateDoc, deleteDoc, serverTimestamp, where, orderBy } from 'firebase/firestore';
import { toast } from '@/lib/toast';
import { logCreate, logUpdate, logDelete } from '@/lib/audit';
import { db } from '@/lib/firebase';

// ============================================
// TYPES
// ============================================

export interface Tenant {
    id: string;
    name: string;
    rut: string;
    industry: string;
    address: string;
    city: string;
    region: string;

    // Contacto principal
    contactPerson: string;
    contactEmail: string;
    contactPhone: string;

    // Representante legal
    legalRepName: string;
    legalRepRut: string;

    // Estado
    status: 'active' | 'inactive' | 'suspended';
    subscription: 'basic' | 'professional' | 'enterprise';

    // Métricas rápidas
    complianceScore: number;
    totalEmployees: number;
    activeTrainings: number;
    meetingsCount: number;

    // Metadata
    driveRootFolderId?: string;
    createdAt: Date;
    createdBy: string;
    updatedAt: Date;
    logoUrl?: string;
}

export type TenantFormData = Omit<Tenant, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'complianceScore' | 'totalEmployees' | 'activeTrainings' | 'meetingsCount'>;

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
// DEMO DATA
// ✅ FIX: Los datos demo con PII ahora están en /api/demo-data (server-side)
// Solo se cargan bajo demanda, no se incluyen en el bundle JS
// ============================================

async function fetchDemoTenants(): Promise<Tenant[]> {
    try {
        const res = await fetch('/api/demo-data?type=tenants');
        if (!res.ok) throw new Error('Failed to fetch demo data');
        const data = await res.json();
        return (data.tenants || []).map((t: any) => ({
            ...t,
            createdAt: new Date(t.createdAt),
            updatedAt: new Date(t.updatedAt),
        }));
    } catch (err) {
        console.warn('Could not fetch demo tenants from API:', err);
        return [];
    }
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
                    // ✅ FIX: Cargar demo data desde API server-side
                    const demoTenants = await fetchDemoTenants();
                    setTenants(demoTenants);
                }
            }
        } catch (err) {
            console.warn('Using demo tenants (Firestore unavailable):', err);
            const demoTenants = await fetchDemoTenants();
            setTenants(demoTenants);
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
        const newTenant: Tenant = {
            ...data,
            id: docRef.id,
            complianceScore: 0,
            totalEmployees: 0,
            activeTrainings: 0,
            meetingsCount: 0,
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
            if (db) {
                await deleteDoc(doc(db, 'tenants', tenantId));
                // ✅ Audit log
                logDelete('', '', 'tenants', tenantId, tenantId);
                toast.success('Empresa eliminada');
            }
        } catch (err) {
            console.error('Error deleting tenant:', err);
            toast.error('Error al eliminar la empresa.');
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
