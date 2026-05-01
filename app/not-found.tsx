import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 px-4">
            <div className="text-center max-w-md">
                <div className="text-8xl font-black text-slate-200 mb-4">404</div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">
                    Página no encontrada
                </h1>
                <p className="text-slate-500 mb-8 leading-relaxed">
                    La página que buscas no existe o fue movida a otra ubicación.
                </p>
                <div className="flex items-center justify-center gap-3">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl 
                                 text-sm font-semibold hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/25"
                    >
                        <Home className="w-4 h-4" />
                        Inicio
                    </Link>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl 
                                 text-sm font-semibold hover:bg-slate-200 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
