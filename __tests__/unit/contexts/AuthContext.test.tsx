import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { onAuthStateChanged, signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { getDoc, setDoc } from 'firebase/firestore';
import { UserRole } from '@/types';

// Guardamos una referencia al callback registrado con onAuthStateChanged
let triggerAuthStateChanged: (user: any) => void = () => {};

describe('AuthContext - Seguridad, Sesión y Control de Acceso', () => {
  const originalEnv = process.env.NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS;

  beforeEach(() => {
    vi.clearAllMocks();
    document.cookie = '';
    // Resetear el valor de process.env
    process.env.NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS = 'admin@compliance-pro.cl,superadmin@compliance-pro.cl';

    // Mock de onAuthStateChanged para capturar el callback
    vi.mocked(onAuthStateChanged).mockImplementation((auth, callback: any) => {
      triggerAuthStateChanged = callback;
      // Iniciar sin usuario
      callback(null);
      return () => {};
    });
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS = originalEnv;
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  );

  it('debe iniciar sin usuario y cargando finalizado', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.userProfile).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.demoMode).toBe(false);
  });

  it('AUTH-01: debe sincronizar la cookie __session al autenticar usuario válido', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Mock de documento de perfil de usuario
    const mockUserDoc = {
      exists: () => true,
      data: () => ({
        uid: 'user-123',
        email: 'user@company.com',
        displayName: 'John Doe',
        role: UserRole.USER,
        tenantId: 'tenant-1',
      }),
    };
    vi.mocked(getDoc).mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ active: true, role: UserRole.USER }),
    } as any); // para checkEmailAuthorized
    vi.mocked(getDoc).mockResolvedValueOnce(mockUserDoc as any); // para el perfil de usuario

    const firebaseUser = {
      uid: 'user-123',
      email: 'user@company.com',
      displayName: 'John Doe',
      photoURL: 'photo.jpg',
      getIdToken: vi.fn().mockResolvedValue('token-12345'),
    };

    await act(async () => {
      triggerAuthStateChanged(firebaseUser);
      // Pequeña espera para microtareas asíncronas
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.user).toBeDefined();
    expect(result.current.userProfile?.role).toBe(UserRole.USER);
    expect(document.cookie).toContain('__session=token-12345');
  });

  it('AUTH-02: debe eliminar cookies y perfiles al desloguearse', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.enableDemoMode();
    });

    expect(result.current.demoMode).toBe(true);
    expect(document.cookie).toContain('demo_session=true');

    await act(async () => {
      await result.current.signOut();
    });

    expect(result.current.demoMode).toBe(false);
    expect(result.current.user).toBeNull();
    expect(document.cookie).not.toContain('demo_session=true');
  });

  it('AUTH-03: debe denegar acceso a correos no autorizados y desloguear', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Mock checkEmailAuthorized retornado como no autorizado
    vi.mocked(getDoc).mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ active: false, role: UserRole.USER }),
    } as any);

    const firebaseUser = {
      uid: 'hacker-123',
      email: 'hacker@malicious.com',
      displayName: 'Hacker',
    };

    await act(async () => {
      triggerAuthStateChanged(firebaseUser);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(signOut).toHaveBeenCalled();
    expect(result.current.user).toBeNull();
    expect(result.current.authError).toContain('Tu cuenta no está autorizada');
    expect(document.cookie).not.toContain('__session');
  });

  it('AUTH-04: debe asignar rol super_admin si coincide con whitelist de variables de entorno', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Mock checkEmailAuthorized no encontrado en base de datos
    vi.mocked(getDoc).mockResolvedValueOnce({
      exists: () => false,
    } as any);

    const firebaseUser = {
      uid: 'admin-123',
      email: 'admin@compliance-pro.cl', // whitelist
      displayName: 'Super Admin',
      photoURL: '',
      getIdToken: vi.fn().mockResolvedValue('token-admin'),
    };

    // User doc doesn't exist yet
    vi.mocked(getDoc).mockResolvedValueOnce({
      exists: () => false,
    } as any);

    await act(async () => {
      triggerAuthStateChanged(firebaseUser);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.userProfile?.role).toBe(UserRole.SUPER_ADMIN);
    expect(setDoc).toHaveBeenCalled(); // Debería persistir con rol super_admin
  });

  it('AUTH-05: debe activar modo demo de forma segura e independiente', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.enableDemoMode();
    });

    expect(result.current.demoMode).toBe(true);
    expect(result.current.userProfile?.role).toBe(UserRole.USER); // USER y no SUPER_ADMIN
    expect(result.current.userProfile?.uid).toContain('demo-');
    expect(document.cookie).toContain('demo_session=true');
  });

  it('AUTH-06: debe registrar Demo Lead validado antes de enviar', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.registerDemoLead({
        name: 'John Doe',
        email: 'john@example.com',
        company: 'ACME Corp',
      });
    });

    expect(setDoc).toHaveBeenCalled();
  });

  it('AUTH-07: debe evitar inserción de lead con datos inválidos', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.registerDemoLead({
        name: '', // vacío inválido
        email: 'not-an-email',
      });
    });

    expect(setDoc).not.toHaveBeenCalled();
  });
});
