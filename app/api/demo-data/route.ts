import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * 🔒 API Route: Demo Data (Server-Side Only + Authenticated + Rate Limited)
 *
 * CAMBIOS DE AUDITORÍA (SEC-03a, CR-06, ME-02):
 * - Requiere cookie de sesión válida (demo_session o __session)
 * - PII sensible (RUTs completos, datos de rep. legal) eliminada
 * - Rate limit: 10 req/min per IP (ME-02)
 *
 * GET /api/demo-data → Retorna tenants + stats demo
 * GET /api/demo-data?type=tenants → Solo tenants
 */

// ═══════════════════════════════════════════════════════
// RATE LIMITING (ME-02)
// ═══════════════════════════════════════════════════════
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function isRateLimited(identifier: string): boolean {
    const now = Date.now();
    const entry = rateLimitMap.get(identifier);

    // Inline cleanup: remove stale entries
    if (rateLimitMap.size > 50) {
        for (const [key, e] of rateLimitMap.entries()) {
            if (now > e.resetTime) rateLimitMap.delete(key);
        }
    }

    if (!entry || now > entry.resetTime) {
        rateLimitMap.set(identifier, { count: 1, resetTime: now + RATE_WINDOW_MS });
        return false;
    }

    entry.count++;
    return entry.count > RATE_LIMIT;
}

// ═══════════════════════════════════════════════════════
// DEMO DATA (server-side only — PII reducida)
// ═══════════════════════════════════════════════════════

const DEMO_TENANTS = [
    {
        id: 'tenant-001',
        name: 'Minera Los Andes SpA',
        rut: '76.***.*10-K', // Masked
        industry: 'Minería',
        address: 'Av. Alameda 1234, Of. 501',
        city: 'Santiago',
        region: 'Metropolitana',
        contactPerson: 'R. Ulloa',
        contactEmail: 'ro***@mineralosandes.cl',
        contactPhone: '+56 9 **** 4321',
        status: 'active',
        subscription: 'professional',
        totalEmployees: 145,
        activeTrainings: 8,
        meetingsCount: 14,
        createdAt: '2025-03-15T00:00:00.000Z',
        createdBy: 'system',
        updatedAt: '2026-02-01T00:00:00.000Z',
    },
    {
        id: 'tenant-002',
        name: 'Constructora Sur Ltda.',
        rut: '77.***.*23-4', // Masked
        industry: 'Construcción',
        address: "Calle O'Higgins 567",
        city: 'Concepción',
        region: 'Biobío',
        contactPerson: 'P. Soto',
        contactEmail: 'ps***@constructorasur.cl',
        contactPhone: '+56 9 **** 5678',
        status: 'active',
        subscription: 'enterprise',
        totalEmployees: 320,
        activeTrainings: 3,
        meetingsCount: 6,
        createdAt: '2025-06-20T00:00:00.000Z',
        createdBy: 'system',
        updatedAt: '2026-01-28T00:00:00.000Z',
    },
];

export async function GET(request: NextRequest) {
    // ═══════════════════════════════════════════════════════
    // 🔒 AUTENTICACIÓN REQUERIDA (Fix SEC-03a / CR-06)
    // Solo usuarios con sesión activa (firmada) pueden acceder a datos demo.
    // ═══════════════════════════════════════════════════════
    const sessionCookie = request.cookies.get('__session');
    const demoSession = request.cookies.get('demo_session');

    const { verifySignedSession } = await import('@/lib/session');
    let isAuthenticated = false;

    if (sessionCookie?.value) {
        try {
            isAuthenticated = await verifySignedSession(sessionCookie.value);
        } catch { }
    }

    if (!isAuthenticated && demoSession?.value) {
        try {
            isAuthenticated = await verifySignedSession(demoSession.value);
        } catch { }
    }

    if (!isAuthenticated) {
        return NextResponse.json(
            { error: 'Unauthorized — sesión inválida o no firmada' },
            { status: 401 }
        );
    }

    // ═══════════════════════════════════════════════════════
    // 🚦 RATE LIMITING (Fix ME-02)
    // ═══════════════════════════════════════════════════════
    const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
    if (isRateLimited(clientIp)) {
        return NextResponse.json(
            { error: 'Too many requests — intente en 1 minuto' },
            { status: 429 }
        );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    // Solo retornar tenants si se pide específicamente
    if (type === 'tenants') {
        return NextResponse.json({ tenants: DEMO_TENANTS });
    }

    return NextResponse.json({
        tenants: DEMO_TENANTS,
        metadata: {
            source: 'server-side-demo',
            count: DEMO_TENANTS.length,
            generatedAt: new Date().toISOString(),
        },
    });
}
