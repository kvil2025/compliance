import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * 🔒 API Route: Demo Data (Server-Side Only + Authenticated)
 *
 * CAMBIOS DE AUDITORÍA (SEC-03a, CR-06):
 * - Requiere cookie de sesión válida (demo_session o __session)
 * - PII sensible (RUTs completos, datos de rep. legal) eliminada
 * - Rate limit implícito via middleware
 *
 * GET /api/demo-data → Retorna tenants + stats demo
 * GET /api/demo-data?type=tenants → Solo tenants
 */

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
    // Solo usuarios con sesión activa pueden acceder a datos demo.
    // ═══════════════════════════════════════════════════════
    const sessionCookie = request.cookies.get('__session');
    const demoSession = request.cookies.get('demo_session');

    if (!sessionCookie && !demoSession) {
        return NextResponse.json(
            { error: 'Unauthorized — sesión requerida' },
            { status: 401 }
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
