// Server Component — sin 'use client' para permitir export metadata
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Términos y Condiciones | Compliance Pro',
    description: 'Términos y condiciones de uso de la plataforma Compliance Pro de Ávila Elgueta Consultores. Conoce tus derechos y obligaciones como usuario.',
    robots: { index: true, follow: true },
    openGraph: {
        title: 'Términos y Condiciones — Compliance Pro',
        description: 'Condiciones de uso de la plataforma de cumplimiento normativo Compliance Pro.',
        type: 'website',
    },
};

export default function TerminosLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
