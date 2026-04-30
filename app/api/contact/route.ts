import { NextRequest, NextResponse } from 'next/server';

// ═══════════════════════════════════════════════════════
// 🔒 RATE LIMITER — Previene spam/DDoS en formularios públicos
// ═══════════════════════════════════════════════════════
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 5; // max requests
const RATE_WINDOW_MS = 60_000; // per minute

function isRateLimited(identifier: string): boolean {
    const now = Date.now();
    const entry = rateLimitMap.get(identifier);

    if (!entry || now > entry.resetTime) {
        rateLimitMap.set(identifier, { count: 1, resetTime: now + RATE_WINDOW_MS });
        return false;
    }

    entry.count++;
    return entry.count > RATE_LIMIT;
}

// Limpiar entradas viejas cada 5 minutos para evitar memory leak
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitMap.entries()) {
        if (now > entry.resetTime) {
            rateLimitMap.delete(key);
        }
    }
}, 5 * 60_000);

// ═══════════════════════════════════════════════════════
// VALIDACIONES
// ═══════════════════════════════════════════════════════
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FIELD_LENGTH = 500;

function sanitizeString(input: string): string {
    return input
        .trim()
        .slice(0, MAX_FIELD_LENGTH)
        .replace(/[<>]/g, ''); // Strip basic HTML tags to prevent XSS
}

// API Route: Contact / Demo Request validation
export async function POST(request: NextRequest) {
    try {
        // 🔒 Rate limiting por IP
        const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
            || request.headers.get('x-real-ip')
            || 'unknown';

        if (isRateLimited(ip)) {
            return NextResponse.json(
                { error: 'Demasiadas solicitudes. Intenta de nuevo en 1 minuto.' },
                { status: 429 }
            );
        }

        const body = await request.json();

        // Sanitizar inputs
        const nombre = sanitizeString(body.nombre || '');
        const email = sanitizeString(body.email || '');
        const empresa = sanitizeString(body.empresa || '');
        const cargo = sanitizeString(body.cargo || '');
        const telefono = sanitizeString(body.telefono || '');
        const empleados = sanitizeString(body.empleados || '');
        const mensaje = sanitizeString(body.mensaje || '');

        // Validate required fields
        if (!nombre || !email || !empresa || !cargo || !telefono || !empleados) {
            return NextResponse.json(
                { error: 'Todos los campos obligatorios deben ser completados' },
                { status: 400 }
            );
        }

        // Validate field lengths
        if (nombre.length < 2 || nombre.length > 100) {
            return NextResponse.json(
                { error: 'El nombre debe tener entre 2 y 100 caracteres' },
                { status: 400 }
            );
        }

        // Validate email format
        if (!EMAIL_REGEX.test(email)) {
            return NextResponse.json(
                { error: 'El formato del email no es válido' },
                { status: 400 }
            );
        }

        // Return success - the actual Firestore write happens client-side
        // This API route validates data and could be extended with email sending
        return NextResponse.json({
            success: true,
            message: 'Solicitud recibida correctamente',
            data: {
                nombre,
                email,
                empresa,
                cargo,
                telefono,
                empleados,
                mensaje,
                timestamp: new Date().toISOString(),
            }
        });
    } catch (error) {
        console.error('Error processing contact form:', error);
        return NextResponse.json(
            { error: 'Error interno del servidor' },
            { status: 500 }
        );
    }
}
