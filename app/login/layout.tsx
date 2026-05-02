// Server Component — sin 'use client'
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Iniciar Sesión | Compliance Pro',
    description: 'Accede a tu panel de cumplimiento normativo.',
    robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
