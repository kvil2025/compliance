'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Chrome, AlertTriangle } from 'lucide-react';

export default function LoginPage() {
    const { user, loading, signInWithGoogle, authError } = useAuth();
    const router = useRouter();
    const [isSigningIn, setIsSigningIn] = useState(false);

    useEffect(() => {
        if (user && !loading) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    const handleGoogleSignIn = async () => {
        try {
            setIsSigningIn(true);
            await signInWithGoogle();
        } catch (error) {
            console.error('Error al iniciar sesión:', error);
        } finally {
            setIsSigningIn(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="glass-card p-8 sm:p-12 max-w-md w-full"
            >
                {/* Logo */}
                <div className="flex justify-center mb-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-900 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg">
                        <Shield className="w-12 h-12 text-white" />
                    </div>
                </div>

                {/* Title */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">
                        Compliance Pro
                    </h1>
                    <p className="text-slate-600">
                        Gestión de Cumplimiento Penal y Laboral
                    </p>
                </div>

                {/* Company */}
                <div className="text-center mb-8">
                    <p className="text-sm text-slate-500">
                        {process.env.NEXT_PUBLIC_COMPANY_NAME || 'Ávila Elgueta'}
                    </p>
                </div>

                {/* Error de autorización */}
                <AnimatePresence>
                    {authError && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3"
                        >
                            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{authError}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Sign In Button */}
                <button
                    onClick={handleGoogleSignIn}
                    disabled={isSigningIn}
                    className="w-full bg-white hover:bg-gray-50 text-slate-900 font-medium py-4 px-6 rounded-xl border-2 border-slate-200 hover:border-primary-900 transition-all duration-300 flex items-center justify-center gap-3 shadow-md hover:shadow-lg group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSigningIn ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-900"></div>
                            <span>Verificando acceso...</span>
                        </>
                    ) : (
                        <>
                            <Chrome className="w-5 h-5 text-primary-900 group-hover:scale-110 transition-transform" />
                            <span>Iniciar sesión con Google</span>
                        </>
                    )}
                </button>

                {/* Info */}
                <div className="mt-8 text-center">
                    <p className="text-xs text-slate-500">
                        Acceso restringido a usuarios autorizados
                    </p>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-slate-200 text-center">
                    <p className="text-xs text-slate-400">
                        © 2026 {process.env.NEXT_PUBLIC_COMPANY_NAME || 'Ávila Elgueta'}. Todos los derechos reservados.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
