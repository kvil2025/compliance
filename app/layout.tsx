import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
    title: {
        default: 'Compliance Pro — Gestión de Cumplimiento Normativo',
        template: '%s | Compliance Pro',
    },
    description: 'Plataforma SaaS para gestión integral de cumplimiento penal (Ley 20.393), laboral (Ley Karin 21.643), medioambiental (ISO 14001) y seguridad ocupacional. Automatiza reuniones, capacitaciones, reportes y evaluación de brechas.',
    keywords: ['compliance', 'cumplimiento', 'ley 20393', 'ley karin', 'gestión normativa', 'auditoría', 'prevención de delitos', 'capacitaciones', 'SaaS Chile'],
    authors: [{ name: 'Ávila Elgueta' }],
    creator: 'Ávila Elgueta',
    robots: {
        index: true,
        follow: true,
    },
    openGraph: {
        type: 'website',
        locale: 'es_CL',
        siteName: 'Compliance Pro',
        title: 'Compliance Pro — Gestión de Cumplimiento Normativo',
        description: 'Automatiza el cumplimiento penal, laboral y medioambiental de tu empresa con IA.',
    },
}

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    themeColor: '#0D2560',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="es" suppressHydrationWarning>
            <head>
                <link rel="icon" href="/favicon.ico" />
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
            </head>
            <body className="antialiased">
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    )
}
