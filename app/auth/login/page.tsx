'use client';

import { motion } from 'framer-motion';
import { Shield, Chrome, ArrowLeft, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function LoginPage() {
    const { signInWithGoogle, user, loading, authError } = useAuth();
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
            alert('Error al iniciar sesión. Por favor, intenta nuevamente.');
        } finally {
            setIsSigningIn(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
            {/* Animated Background */}
            <div className="absolute inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 via-secondary-500/20 to-primary-500/20 animate-gradient" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-md"
            >
                {/* Back Button */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-primary-600 mb-8 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Volver al inicio
                </Link>

                {/* Login Card */}
                <div className="glass-card p-8 sm:p-12">
                    {/* Logo */}
                    <div className="flex justify-center mb-8">
                        <div className="p-4 bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl shadow-xl">
                            <Shield className="w-12 h-12 text-white" />
                        </div>
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl font-bold text-center mb-2">
                        Bienvenido a Compliance Pro
                    </h1>
                    <p className="text-center text-slate-600 dark:text-slate-300 mb-8">
                        Inicia sesión con tu cuenta de Google autorizada
                    </p>

                    {/* Error de autorización */}
                    {authError && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3"
                        >
                            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700 dark:text-red-300">{authError}</p>
                        </motion.div>
                    )}

                    {/* Google Sign In Button */}
                    <button
                        onClick={handleGoogleSignIn}
                        disabled={isSigningIn}
                        className="w-full bg-white dark:bg-slate-800 text-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 px-6 py-4 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                    >
                        {isSigningIn ? (
                            <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
                                Iniciando sesión...
                            </>
                        ) : (
                            <>
                                <Chrome className="w-5 h-5" />
                                Continuar con Google
                            </>
                        )}
                    </button>

                    {/* Security Notice */}
                    <div className="mt-8 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-800">
                        <p className="text-sm text-center text-slate-600 dark:text-slate-300">
                            🔒 Solo usuarios autorizados pueden acceder al sistema.
                            <br />
                            Cumplimiento Ley 19.628 - Protección de datos personales
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-8">
                    © 2026 Ávila Elgueta. Todos los derechos reservados.
                </p>
            </motion.div>
        </div>
    );
}
