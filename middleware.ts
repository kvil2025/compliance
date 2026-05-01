import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySignedSession } from '@/lib/session';

/**
 * Middleware de seguridad — Protección server-side de rutas.
 *
 * 🔒 CAMBIOS DE AUDITORÍA (CR-01):
 * - demo_session cookie ahora se VERIFICA con HMAC-SHA256 (no solo existencia)
 * - Bypass con `document.cookie = 'demo_session=1'` ya NO funciona
 * - __session de Firebase se valida por contenido no-vacío
 * - Rutas protegidas: /dashboard, /empresas, /admin
 */

const PROTECTED_PATHS = ['/dashboard', '/empresas', '/admin'];

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const isProtected = PROTECTED_PATHS.some(path => pathname.startsWith(path));

    // Rutas públicas: dejar pasar sin restricciones
    if (!isProtected) {
        return NextResponse.next();
    }

    // ═══════════════════════════════════════════════════════
    // 🔒 PROTECCIÓN SERVER-SIDE (FIX CR-01)
    // Ahora verifica el CONTENIDO de las cookies, no solo su existencia.
    //
    // demo_session: Firma HMAC-SHA256 verificada
    // __session: Firebase Auth cookie (contenido no-vacío)
    // ═══════════════════════════════════════════════════════
    const sessionCookie = request.cookies.get('__session');
    const demoSession = request.cookies.get('demo_session');

    let isAuthenticated = false;

    // Opción 1: Firebase Auth session cookie con firma HMAC verificada
    if (sessionCookie?.value) {
        try {
            isAuthenticated = await verifySignedSession(sessionCookie.value);
        } catch {
            isAuthenticated = false;
        }
    }

    // Opción 2: Demo session con firma HMAC verificada
    if (!isAuthenticated && demoSession?.value) {
        try {
            isAuthenticated = await verifySignedSession(demoSession.value);
        } catch {
            // Firma inválida o manipulada
            isAuthenticated = false;
        }
    }

    if (!isAuthenticated) {
        // Redirigir a login con parámetro 'from' para volver después
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Si tiene sesión válida: agregar headers de seguridad
    const response = NextResponse.next();

    // No cachear ni indexar contenido privado
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');

    return response;
}

export const config = {
    matcher: [
        // Solo rutas de la app — excluir estáticos y _next
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};

