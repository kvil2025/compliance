import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware de seguridad — Protección server-side de rutas.
 *
 * 🔒 CAMBIOS DE AUDITORÍA:
 * - Ahora REDIRIGE a /login si no hay cookie de sesión (antes solo agregaba headers)
 * - Rutas protegidas: /dashboard, /empresas, /admin
 * - Firebase Auth usa localStorage (client-side), pero verificamos cookie __session
 *   o demo_session para protección edge-level
 */

const PROTECTED_PATHS = ['/dashboard', '/empresas', '/admin'];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const isProtected = PROTECTED_PATHS.some(path => pathname.startsWith(path));

    // Rutas públicas: dejar pasar sin restricciones
    if (!isProtected) {
        return NextResponse.next();
    }

    // ═══════════════════════════════════════════════════════
    // 🔒 PROTECCIÓN SERVER-SIDE
    // Verificar cookie de sesión para rutas privadas.
    // Firebase Auth usa localStorage, así que verificamos
    // la cookie __session (set por Firebase) o demo_session.
    // ═══════════════════════════════════════════════════════
    const sessionCookie = request.cookies.get('__session');
    const demoSession = request.cookies.get('demo_session');

    if (!sessionCookie && !demoSession) {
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
