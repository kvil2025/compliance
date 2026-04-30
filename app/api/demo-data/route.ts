import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * 🔒 API Route: Demo Data (Server-Side Only)
 *
 * Sirve los datos de demostración desde el servidor, no desde
 * el bundle client-side. Esto evita que PII ficticia (RUTs,
 * emails, teléfonos) sea visible en el código fuente del navegador.
 *
 * GET /api/demo-data → Retorna tenants + stats demo
 * GET /api/demo-data?type=tenants → Solo tenants
 */

// ═══════════════════════════════════════════════════════
// DEMO DATA (ahora server-side — no se incluye en el JS bundle)
// ═══════════════════════════════════════════════════════

const DEMO_TENANTS = [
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
        createdAt: '2025-03-15T00:00:00.000Z',
        createdBy: 'system',
        updatedAt: '2026-02-01T00:00:00.000Z',
    },
    {
        id: 'tenant-002',
        name: 'Constructora Sur Ltda.',
        rut: '77.890.123-4',
        industry: 'Construcción',
        address: "Calle O'Higgins 567",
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
        createdAt: '2025-06-20T00:00:00.000Z',
        createdBy: 'system',
        updatedAt: '2026-01-28T00:00:00.000Z',
    },
];

export async function GET(request: NextRequest) {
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
