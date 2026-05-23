'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { collection, query, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';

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
// DEMO DATA (para funcionar sin Firebase)
// ============================================

const DEMO_TENANTS: Tenant[] = [
    {
        id: 'tenant-001',
        name: 'Minera Los Andes SpA',
        rut: '76.543.210-K',
        industry: 'Minería',
        address: 'Av. Alameda 1234, Of. 501',
        city: 'Santiago',
        region: 'Metropolitana',
        contactPerson: 'Romina Ulloa',
        contactEmail: 'romina.ulloa@mineralosandes.cl',
        contactPhone: '+56 9 8765 4321',
        legalRepName: 'Carlos Mendoza Ríos',
        legalRepRut: '12.345.678-9',
        status: 'active',
        subscription: 'professional',
        complianceScore: 72,
        totalEmployees: 145,
        activeTrainings: 8,
        meetingsCount: 14,
        createdAt: new Date('2025-03-15'),
        createdBy: 'system',
        updatedAt: new Date('2026-02-01'),
    },
    {
        id: 'tenant-002',
        name: 'Constructora Sur Ltda.',
        rut: '77.890.123-4',
        industry: 'Construcción',
        address: 'Calle O\'Higgins 567',
        city: 'Concepción',
        region: 'Biobío',
        contactPerson: 'Pedro Soto Vargas',
        contactEmail: 'psoto@constructorasur.cl',
        contactPhone: '+56 9 1234 5678',
        legalRepName: 'Ana María López',
        legalRepRut: '10.987.654-3',
        status: 'active',
        subscription: 'enterprise',
        complianceScore: 45,
        totalEmployees: 320,
        activeTrainings: 3,
        meetingsCount: 6,
        createdAt: new Date('2025-06-20'),
        createdBy: 'system',
        updatedAt: new Date('2026-01-28'),
    },
];

// ============================================
// CONTEXT
// ============================================

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
    const { demoMode, userProfile } = useAuth();
    const [tenants, setTenants] = useState<Tenant[]>(DEMO_TENANTS);
    const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Recuperar tenant seleccionado del localStorage y auto-seleccionar si es el único disponible
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedTenantId = localStorage.getItem('selectedTenantId');
            let restored = false;
            if (savedTenantId) {
                const tenant = tenants.find(t => t.id === savedTenantId);
                if (tenant) {
                    setSelectedTenant(tenant);
                    restored = true;
                }
            }

            if (!restored && tenants.length === 1) {
                setSelectedTenant(tenants[0]);
                localStorage.setItem('selectedTenantId', tenants[0].id);
            }
        }
    }, [tenants]);

    // Cargar tenants de Firestore (bypasseando en demoMode)
    const refreshTenants = useCallback(async () => {
        setLoading(true);
        setError(null);

        if (demoMode) {
            setTenants(DEMO_TENANTS);
            setLoading(false);
            return;
        }

        if (!userProfile) {
            setTenants([]);
            setLoading(false);
            return;
        }

        try {
            if (db) {
                const isSuperAdmin = userProfile.role === UserRole.SUPER_ADMIN;

                if (isSuperAdmin) {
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
                } else {
                    // Si no es super_admin, consultar únicamente su empresa asignada (tenantId)
                    if (!userProfile.tenantId) {
                        setTenants([]);
                        setLoading(false);
                        return;
                    }
                    const tenantDocRef = doc(db, 'tenants', userProfile.tenantId);
                    const docSnap = await getDoc(tenantDocRef);

                    if (docSnap.exists()) {
                        const tenantData = {
                            id: docSnap.id,
                            ...docSnap.data(),
                            createdAt: docSnap.data().createdAt?.toDate?.() || new Date(),
                            updatedAt: docSnap.data().updatedAt?.toDate?.() || new Date(),
                        } as Tenant;
                        setTenants([tenantData]);
                    } else {
                        setTenants([]);
                    }
                }
            } else {
                setTenants(DEMO_TENANTS);
            }
        } catch (err: any) {
            console.error('Error fetching tenants from Firestore:', err);
            setError(err.message || 'Error al cargar las empresas');
            setTenants([]);
        } finally {
            setLoading(false);
        }
    }, [demoMode, userProfile]);

    // Cargar al inicio y al cambiar el usuario/modo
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
        setError(null);
        const newTenant: Tenant = {
            ...data,
            id: `tenant-${Date.now()}`,
            complianceScore: 0,
            totalEmployees: 0,
            activeTrainings: 0,
            meetingsCount: 0,
            createdAt: new Date(),
            createdBy: userId,
            updatedAt: new Date(),
        };

        if (demoMode) {
            setTenants(prev => [...prev, newTenant]);
            return newTenant;
        }

        if (!userProfile || userProfile.role !== UserRole.SUPER_ADMIN) {
            const err = new Error('No tienes permisos para crear una empresa. Se requiere rol de Super Administrador.');
            setError(err.message);
            throw err;
        }

        try {
            if (db) {
                await setDoc(doc(db, 'tenants', newTenant.id), {
                    ...newTenant,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                });
            }
        } catch (err: any) {
            console.error('Error creating tenant in Firestore:', err);
            setError(err.message || 'Error al crear la empresa');
            throw err;
        }

        setTenants(prev => [...prev, newTenant]);
        return newTenant;
    }, [demoMode, userProfile]);

    const updateTenant = useCallback(async (tenantId: string, data: Partial<TenantFormData>) => {
        setError(null);
        if (demoMode) {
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
            return;
        }

        const isSuperAdmin = userProfile?.role === UserRole.SUPER_ADMIN;
        const isAdminClient = userProfile?.role === UserRole.ADMIN_CLIENT && userProfile?.tenantId === tenantId;
        if (!userProfile || (!isSuperAdmin && !isAdminClient)) {
            const err = new Error('No tienes permisos para actualizar esta empresa. Se requiere rol de Administrador o Super Administrador.');
            setError(err.message);
            throw err;
        }

        try {
            if (db) {
                await updateDoc(doc(db, 'tenants', tenantId), {
                    ...data,
                    updatedAt: serverTimestamp(),
                });
            }
        } catch (err: any) {
            console.error('Error updating tenant in Firestore:', err);
            setError(err.message || 'Error al actualizar la empresa');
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
    }, [demoMode, userProfile, selectedTenant]);

    const deleteTenant = useCallback(async (tenantId: string) => {
        setError(null);
        if (demoMode) {
            setTenants(prev => prev.filter(t => t.id !== tenantId));
            if (selectedTenant?.id === tenantId) {
                setSelectedTenant(null);
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('selectedTenantId');
                }
            }
            return;
        }

        if (!userProfile || userProfile.role !== UserRole.SUPER_ADMIN) {
            const err = new Error('No tienes permisos para eliminar una empresa. Se requiere rol de Super Administrador.');
            setError(err.message);
            throw err;
        }

        try {
            if (db) {
                await deleteDoc(doc(db, 'tenants', tenantId));
            }
        } catch (err: any) {
            console.error('Error deleting tenant from Firestore:', err);
            setError(err.message || 'Error al eliminar la empresa');
            throw err;
        }

        setTenants(prev => prev.filter(t => t.id !== tenantId));
        if (selectedTenant?.id === tenantId) {
            setSelectedTenant(null);
            if (typeof window !== 'undefined') {
                localStorage.removeItem('selectedTenantId');
            }
        }
    }, [demoMode, userProfile, selectedTenant]);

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
