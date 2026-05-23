import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { TenantProvider, useTenant } from '@/contexts/TenantContext';
import { UserRole } from '@/types';
import { getDoc, getDocs, setDoc } from 'firebase/firestore';

// Mock de useAuth
const mockAuthValues = {
  demoMode: false,
  userProfile: null as any,
};

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockAuthValues,
}));

describe('TenantContext - Optimización, Seguridad (RBAC) y Manejo de Errores', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthValues.demoMode = false;
    mockAuthValues.userProfile = null;
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <TenantProvider>{children}</TenantProvider>
  );

  it('debe iniciar con DEMO_TENANTS y cargarlos inmediatamente en demoMode sin llamar a Firestore', async () => {
    mockAuthValues.demoMode = true;
    mockAuthValues.userProfile = {
      uid: 'demo-uid',
      email: 'demo@compliance-pro.cl',
      displayName: 'Demo User',
      role: UserRole.USER,
      tenantId: 'demo-tenant',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const { result } = renderHook(() => useTenant(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.tenants.length).toBeGreaterThan(0);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    
    expect(getDocs).not.toHaveBeenCalled();
    expect(getDoc).not.toHaveBeenCalled();
  });

  it('debe consultar la colección completa si el usuario es super_admin', async () => {
    mockAuthValues.demoMode = false;
    mockAuthValues.userProfile = {
      uid: 'super-admin-uid',
      email: 'admin@compliance-pro.cl',
      displayName: 'Super Admin',
      role: UserRole.SUPER_ADMIN,
      tenantId: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockDocs = [
      {
        id: 'tenant-1',
        data: () => ({
          name: 'Company A',
          rut: '1-9',
          createdAt: { toDate: () => new Date() },
          updatedAt: { toDate: () => new Date() },
        }),
      },
    ];

    vi.mocked(getDocs).mockResolvedValue({
      empty: false,
      docs: mockDocs,
    } as any);

    const { result } = renderHook(() => useTenant(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(getDocs).toHaveBeenCalled();
    expect(result.current.tenants.length).toBe(1);
    expect(result.current.tenants[0].name).toBe('Company A');
  });

  it('debe consultar un único tenant por su ID si el usuario no es super_admin', async () => {
    mockAuthValues.demoMode = false;
    mockAuthValues.userProfile = {
      uid: 'client-admin-uid',
      email: 'client@compliance-pro.cl',
      displayName: 'Client Admin',
      role: UserRole.ADMIN_CLIENT,
      tenantId: 'tenant-unique-123',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockDoc = {
      exists: () => true,
      id: 'tenant-unique-123',
      data: () => ({
        name: 'Unique Client SpA',
        rut: '2-7',
        createdAt: { toDate: () => new Date() },
        updatedAt: { toDate: () => new Date() },
      }),
    };

    vi.mocked(getDoc).mockResolvedValue(mockDoc as any);

    const { result } = renderHook(() => useTenant(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(getDoc).toHaveBeenCalled();
    expect(getDocs).not.toHaveBeenCalled();
    expect(result.current.tenants.length).toBe(1);
    expect(result.current.tenants[0].id).toBe('tenant-unique-123');
    expect(result.current.tenants[0].name).toBe('Unique Client SpA');
  });

  it('debe auto-seleccionar el tenant si la lista contiene exactamente un elemento', async () => {
    mockAuthValues.demoMode = false;
    mockAuthValues.userProfile = {
      uid: 'client-admin-uid',
      email: 'client@compliance-pro.cl',
      displayName: 'Client Admin',
      role: UserRole.ADMIN_CLIENT,
      tenantId: 'tenant-unique-123',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockDoc = {
      exists: () => true,
      id: 'tenant-unique-123',
      data: () => ({
        name: 'Unique Client SpA',
        rut: '2-7',
        createdAt: { toDate: () => new Date() },
        updatedAt: { toDate: () => new Date() },
      }),
    };

    vi.mocked(getDoc).mockResolvedValue(mockDoc as any);

    const { result } = renderHook(() => useTenant(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.selectedTenant).not.toBeNull();
    expect(result.current.selectedTenant?.id).toBe('tenant-unique-123');
  });

  it('debe rechazar la creación de tenant si el usuario no es super_admin', async () => {
    mockAuthValues.demoMode = false;
    mockAuthValues.userProfile = {
      uid: 'client-admin-uid',
      email: 'client@compliance-pro.cl',
      displayName: 'Client Admin',
      role: UserRole.ADMIN_CLIENT,
      tenantId: 'tenant-unique-123',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const { result } = renderHook(() => useTenant(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    let errorThrown: any;
    await act(async () => {
      try {
        await result.current.createTenant({
          name: 'Nueva Empresa',
          rut: '3-5',
          industry: 'Servicios',
          address: 'Calle 1',
          city: 'Santiago',
          region: 'Metropolitana',
          contactPerson: 'Contacto',
          contactEmail: 'contacto@nueva.cl',
          contactPhone: '123456789',
          legalRepName: 'Representante',
          legalRepRut: '4-3',
          status: 'active',
          subscription: 'basic',
        }, 'userId');
      } catch (err) {
        errorThrown = err;
      }
    });

    expect(errorThrown).toBeDefined();
    expect(errorThrown.message).toContain('No tienes permisos');
    expect(result.current.error).toContain('No tienes permisos');
  });

  it('debe permitir la creación de tenant si el usuario es super_admin', async () => {
    mockAuthValues.demoMode = false;
    mockAuthValues.userProfile = {
      uid: 'super-admin-uid',
      email: 'admin@compliance-pro.cl',
      displayName: 'Super Admin',
      role: UserRole.SUPER_ADMIN,
      tenantId: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(setDoc).mockResolvedValue();

    const { result } = renderHook(() => useTenant(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    let created: any;
    await act(async () => {
      created = await result.current.createTenant({
        name: 'Nueva Empresa Super',
        rut: '3-5',
        industry: 'Servicios',
        address: 'Calle 1',
        city: 'Santiago',
        region: 'Metropolitana',
        contactPerson: 'Contacto',
        contactEmail: 'contacto@nueva.cl',
        contactPhone: '123456789',
        legalRepName: 'Representante',
        legalRepRut: '4-3',
        status: 'active',
        subscription: 'basic',
      }, 'super-admin-uid');
    });

    expect(setDoc).toHaveBeenCalled();
    expect(created.name).toBe('Nueva Empresa Super');
  });

  it('debe propagar los errores de Firestore al estado de error en refreshTenants', async () => {
    mockAuthValues.demoMode = false;
    mockAuthValues.userProfile = {
      uid: 'super-admin-uid',
      email: 'admin@compliance-pro.cl',
      displayName: 'Super Admin',
      role: UserRole.SUPER_ADMIN,
      tenantId: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(getDocs).mockRejectedValue(new Error('Permission Denied de Firestore'));

    const { result } = renderHook(() => useTenant(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.error).toBe('Permission Denied de Firestore');
    expect(result.current.tenants).toEqual([]);
  });
});
