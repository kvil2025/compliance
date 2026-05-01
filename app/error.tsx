'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

/**
 * 🛡️ Route Error Boundary (ME-04)
 * Captura errores en rutas individuales sin tumbar toda la app.
 */
export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error('[ROUTE ERROR]', error);
    }, [error]);

    return (
        <div className="min-h-[60vh] flex items-center justify-center px-4">
            <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">
                    Algo salió mal
                </h2>
                <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                    No pudimos cargar esta sección. Puedes intentar de nuevo o volver al inicio.
                    {error.digest && (
                        <span className="block mt-2 text-xs text-slate-400">
                            Ref: {error.digest}
                        </span>
                    )}
                </p>
                <div className="flex items-center justify-center gap-3">
                    <button
                        onClick={reset}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl 
                                 text-sm font-semibold hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/25"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Reintentar
                    </button>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl 
                                 text-sm font-semibold hover:bg-slate-200 transition-colors"
                    >
                        <Home className="w-4 h-4" />
                        Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
