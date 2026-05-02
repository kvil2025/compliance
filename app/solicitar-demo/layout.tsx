// Server Component — sin 'use client' para permitir export metadata
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Solicitar Demo | Compliance Pro',
    description: 'Solicita una demostración gratuita de Compliance Pro. Automatiza el cumplimiento normativo de tu empresa: Ley 20.393, Ley Karin, ISO 14001 y más.',
    robots: { index: true, follow: true },
    openGraph: {
        title: 'Solicita tu Demo Gratis — Compliance Pro',
        description: 'Descubre cómo Compliance Pro automatiza el cumplimiento normativo de tu empresa en minutos.',
        type: 'website',
    },
    alternates: {
        canonical: '/solicitar-demo',
    },
};

export default function SolicitarDemoLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
