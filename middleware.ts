import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware de seguridad — Solo agrega headers HTTP.
 *
 * NOTA: Firebase Auth usa localStorage (client-side), no cookies.
 * Por eso la protección de rutas la hace ProtectedRoute (client-side).
 * Este middleware solo añade headers de seguridad y bloquea scrapers/robots
 * en rutas privadas.
 */
export function middleware(request: NextRequest) {
    const response = NextResponse.next();

    // Rutas privadas: no indexar y no cachear
    const privatePaths = ['/dashboard', '/empresas', '/admin'];
    const isPrivate = privatePaths.some(p => request.nextUrl.pathname.startsWith(p));

    if (isPrivate) {
        response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
        response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }

    return response;
}

export const config = {
    matcher: [
        // Solo rutas de la app — excluir estáticos y _next
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};
