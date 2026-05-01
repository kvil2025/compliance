'use client';

import { useEffect } from 'react';
import { AlertCircle, RefreshCcw } from 'lucide-react';
import { ElguetaLogoCompact } from '@/components/ElguetaLogo';

export default function ErrorBoundary({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Enviar a un sistema de tracking (Sentry, etc)
        console.error('Unhandled App Error:', error);
    }, [error]);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200/60 p-8 max-w-md w-full shadow-lg text-center">
                <div className="flex justify-center mb-6">
                    <ElguetaLogoCompact />
                </div>
                
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-8 h-8" />
                </div>
                
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Algo salió mal</h2>
                <p className="text-slate-500 mb-6">
                    Ha ocurrido un error inesperado. Hemos registrado el problema para solucionarlo pronto.
                </p>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-left mb-6 overflow-hidden">
                    <p className="text-xs font-mono text-slate-600 truncate">
                        {error.message || 'Error interno de la aplicación'}
                    </p>
                    {error.digest && (
                        <p className="text-xs font-mono text-slate-400 mt-1">
                            Digest: {error.digest}
                        </p>
                    )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={() => window.location.href = '/'}
                        className="btn-secondary flex-1"
                    >
                        Volver al Inicio
                    </button>
                    <button
                        onClick={() => reset()}
                        className="btn-primary flex-1 inline-flex justify-center items-center gap-2"
                    >
                        <RefreshCcw className="w-4 h-4" />
                        Reintentar
                    </button>
                </div>
            </div>
        </div>
    );
}
