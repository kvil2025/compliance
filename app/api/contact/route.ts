import { NextRequest, NextResponse } from 'next/server';

// API Route: Contact / Demo Request validation
// The actual Firestore write happens client-side

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { nombre, email, empresa, cargo, telefono, empleados, mensaje } = body;

        // Validate required fields
        if (!nombre || !email || !empresa || !cargo || !telefono || !empleados) {
            return NextResponse.json(
                { error: 'Todos los campos obligatorios deben ser completados' },
                { status: 400 }
            );
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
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
                mensaje: mensaje || '',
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
