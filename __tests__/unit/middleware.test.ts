import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import { middleware } from '@/middleware';

describe('Middleware de Control de Acceso', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createMockRequest = (path: string, cookies: Record<string, string> = {}) => {
    const url = `https://compliance-pro.cl${path}`;
    const req = new NextRequest(url);
    
    // Inyectar mocks de cookies
    Object.defineProperty(req, 'cookies', {
      value: {
        get: (name: string) => {
          if (cookies[name]) {
            return { name, value: cookies[name] };
          }
          return undefined;
        }
      },
      configurable: true
    });
    return req;
  };

  it('debe permitir el acceso directo a rutas públicas sin redirección', () => {
    const request = createMockRequest('/login');
    const response = middleware(request) as NextResponse;
    
    expect(response).toBeDefined();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('debe redirigir al login si se accede a una ruta protegida sin sesión ni demo', () => {
    const request = createMockRequest('/dashboard/reportes');
    const response = middleware(request) as NextResponse;
    
    expect(response).toBeDefined();
    expect(response.headers.get('location')).toContain('/login?from=%2Fdashboard%2Freportes');
  });

  it('debe permitir paso al dashboard si la cookie __session está presente', () => {
    const request = createMockRequest('/dashboard', { '__session': 'firebase-token-valido' });
    const response = middleware(request) as NextResponse;
    
    expect(response).toBeDefined();
    // Debe inyectar cabeceras de seguridad y no-indexación
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(response.headers.get('Cache-Control')).toContain('no-store');
  });

  it('debe permitir paso al dashboard si la cookie demo_session está activa', () => {
    const request = createMockRequest('/dashboard/academia', { 'demo_session': 'true' });
    const response = middleware(request) as NextResponse;
    
    expect(response).toBeDefined();
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });
});
