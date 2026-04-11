'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Chrome, AlertTriangle, ArrowLeft } from 'lucide-react';
import ElguetaLogo, { ElguetaIcon } from '@/components/ElguetaLogo';
import Link from 'next/link';
import DemoLeadModal from '@/components/DemoLeadModal';

export default function LoginPage() {
    const { user, loading, signInWithGoogle, authError, enableDemoMode, demoMode } = useAuth();
    const router = useRouter();
    const [isSigningIn, setIsSigningIn] = useState(false);
    const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

    useEffect(() => {
        // Solo redirigir automáticamente si NO es modo demo
        if (user && !loading && !demoMode) {
            router.push('/dashboard');
        }
    }, [user, loading, router, demoMode]);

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
        <div className="min-h-screen flex">
            {/* Left Panel - Brand */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-[#0A1628] via-[#1B2B4B] to-[#0D1B36] items-center justify-center overflow-hidden">
                {/* Background decorations */}
                <div className="absolute top-1/4 right-0 w-[400px] h-[400px] rounded-full opacity-10 blur-[100px]"
                    style={{ background: 'radial-gradient(circle, #E8461E, transparent)' }}
                />
                <div className="absolute bottom-0 left-1/4 w-[300px] h-[300px] rounded-full opacity-10 blur-[80px]"
                    style={{ background: 'radial-gradient(circle, #3B82F6, transparent)' }}
                />
                <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[length:40px_40px]" />

                <div className="relative z-10 text-center p-12">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                    >
                        <ElguetaLogo variant="white" size="xl" animated />
                    </motion.div>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 1 }}
                        className="mt-8 text-white/40 text-lg max-w-md"
                    >
                        Plataforma SaaS para la gestión de cumplimiento normativo penal y laboral
                    </motion.p>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-50 p-6 sm:p-12">
                <div className="w-full max-w-md">
                    {/* Back to home */}
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-600 transition-colors mb-10"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Volver al inicio
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        {/* Logo for mobile */}
                        <div className="flex justify-center mb-8 lg:hidden">
                            <ElguetaLogo variant="dark" size="lg" />
                        </div>

                        {/* Desktop greeting */}
                        <div className="hidden lg:block mb-10">
                            <div className="flex items-center gap-3 mb-4">
                                <ElguetaIcon size={40} />
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900">Bienvenido</h1>
                                    <p className="text-sm text-slate-500">Iniciar sesión en tu cuenta</p>
                                </div>
                            </div>
                        </div>

                        {/* Mobile title */}
                        <div className="text-center lg:hidden mb-8">
                            <h1 className="text-2xl font-bold text-slate-900 mb-2">Bienvenido</h1>
                            <p className="text-sm text-slate-500">Iniciar sesión en tu cuenta</p>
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
                            className="w-full bg-white hover:bg-gray-50 text-slate-900 font-medium py-4 px-6 rounded-2xl 
                                     border-2 border-slate-200 hover:border-[#1B2B4B] transition-all duration-300 
                                     flex items-center justify-center gap-3 shadow-lg hover:shadow-xl 
                                     group disabled:opacity-50 disabled:cursor-not-allowed
                                     hover:-translate-y-0.5 active:translate-y-0"
                        >
                            {isSigningIn ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#1B2B4B]"></div>
                                    <span>Verificando acceso...</span>
                                </>
                            ) : (
                                <>
                                    <Chrome className="w-5 h-5 text-[#1B2B4B] group-hover:scale-110 transition-transform" />
                                    <span>Iniciar sesión con Google</span>
                                </>
                            )}
                        </button>

                        {/* Divider */}
                        <div className="my-8 flex items-center gap-4">
                            <div className="flex-1 h-px bg-slate-200" />
                            <span className="text-xs text-slate-400 font-medium">o</span>
                            <div className="flex-1 h-px bg-slate-200" />
                        </div>

                        {/* Demo access */}
                        <button
                            onClick={() => setIsDemoModalOpen(true)}
                            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 
                                     bg-[#1B2B4B] text-white rounded-2xl text-sm font-semibold
                                     hover:bg-[#142038] transition-all hover:-translate-y-0.5 active:translate-y-0
                                     shadow-lg shadow-[#1B2B4B]/20"
                        >
                            Acceder al Demo
                        </button>

                        {/* Info */}
                        <div className="mt-8 text-center">
                            <p className="text-xs text-slate-400">
                                Acceso restringido a usuarios autorizados
                            </p>
                        </div>

                        {/* Footer */}
                        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                            <p className="text-xs text-slate-400">
                                © 2026 Elgueta Compliance & Legal. Todos los derechos reservados.
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Lead Capture Modal */}
            <DemoLeadModal
                isOpen={isDemoModalOpen}
                onClose={() => setIsDemoModalOpen(false)}
                onSuccess={() => {
                    setIsDemoModalOpen(false);
                    enableDemoMode();
                    router.push('/empresas');
                }}
            />
        </div>
    );
}
