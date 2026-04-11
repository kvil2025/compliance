import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Rutas que requieren autenticación
const PROTECTED_PATHS = [
    '/dashboard',
    '/empresas',
    '/admin',
];

// Rutas públicas que nunca redirigen
const PUBLIC_PATHS = [
    '/login',
    '/solicitar-demo',
    '/',
];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Verificar si la ruta requiere protección
    const isProtected = PROTECTED_PATHS.some(path =>
        pathname.startsWith(path)
    );

    if (!isProtected) {
        return NextResponse.next();
    }

    // Firebase guarda la sesión en localStorage (client-side),
    // así que usamos una cookie de sesión que seteamos al autenticarse.
    // Mientras tanto, verificamos la cookie __session de Firebase o
    // el flag que seteamos manualmente.
    const sessionCookie = request.cookies.get('__session');
    const demoSession = request.cookies.get('demo_session');

    // Si no hay ninguna sesión activa → redirigir a login
    if (!sessionCookie && !demoSession) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Agregar headers de seguridad a respuestas protegidas
    const response = NextResponse.next();
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow'); // No indexar rutas privadas

    return response;
}

export const config = {
    matcher: [
        '/dashboard/:path*',
        '/empresas/:path*',
        '/admin/:path*',
        // Excluir archivos estáticos y API routes de Next.js
        '/((?!_next/static|_next/image|favicon.ico|api/).*)',
    ],
};
