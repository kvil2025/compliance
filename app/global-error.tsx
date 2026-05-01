'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * 🛡️ Global Error Boundary (ME-04)
 * Captura errores no manejados en client components.
 * Muestra UI amigable en vez de pantalla blanca.
 */
export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log error for monitoring (Vercel Analytics, Sentry, etc.)
        console.error('[GLOBAL ERROR]', error);
    }, [error]);

    return (
        <html>
            <body>
                <div style={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #0f172a, #1e293b)',
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                }}>
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        background: 'rgba(255,255,255,0.05)',
                        borderRadius: '1.5rem',
                        border: '1px solid rgba(255,255,255,0.1)',
                        maxWidth: '480px',
                    }}>
                        <div style={{
                            width: '64px', height: '64px',
                            background: 'rgba(239,68,68,0.1)',
                            borderRadius: '16px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 1.5rem',
                        }}>
                            <AlertTriangle style={{ width: '32px', height: '32px', color: '#ef4444' }} />
                        </div>
                        <h2 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '0.75rem' }}>
                            Error Inesperado
                        </h2>
                        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                            Ocurrió un error en la aplicación. El equipo técnico ha sido notificado.
                            {error.digest && (
                                <span style={{ display: 'block', marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
                                    Código: {error.digest}
                                </span>
                            )}
                        </p>
                        <button
                            onClick={reset}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '8px',
                                padding: '0.75rem 1.5rem',
                                background: '#3b82f6', color: '#fff',
                                border: 'none', borderRadius: '12px',
                                fontSize: '0.9rem', fontWeight: '600',
                                cursor: 'pointer',
                            }}
                        >
                            <RefreshCw style={{ width: '16px', height: '16px' }} />
                            Reintentar
                        </button>
                    </div>
                </div>
            </body>
        </html>
    );
}
