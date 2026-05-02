// Server Component — sin 'use client' para permitir export metadata
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Política de Privacidad | Compliance Pro',
    description: 'Política de privacidad y protección de datos personales de Compliance Pro, conforme a la Ley 19.628 sobre Protección de la Vida Privada de Chile.',
    robots: { index: true, follow: true },
    openGraph: {
        title: 'Política de Privacidad — Compliance Pro',
        description: 'Cómo recopilamos, usamos y protegemos tus datos personales según la normativa chilena.',
        type: 'website',
    },
};

export default function PrivacidadLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
