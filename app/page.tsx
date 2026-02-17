'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import {
    Shield,
    FileCheck,
    GraduationCap,
    BarChart3,
    Lock,
    Cloud,
    CheckCircle2,
    ArrowRight,
    Users,
    Calendar,
    FileText
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user && !loading) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900"></div>
            </div>
        );
    }
    const features = [
        {
            icon: FileCheck,
            title: 'Onboarding Inteligente',
            description: 'Checklist automatizado para identificar brechas de cumplimiento',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            icon: Calendar,
            title: 'Bitácora Digital',
            description: 'Registro de reuniones quincenales con carga de evidencias',
            color: 'from-secondary-600 to-secondary-700'
        },
        {
            icon: GraduationCap,
            title: 'Academia E-learning',
            description: 'Capacitación con videos y evaluaciones certificadas',
            color: 'from-orange-500 to-red-500'
        },
        {
            icon: BarChart3,
            title: 'Reporting Automático',
            description: 'Generación de informes PDF mensuales automatizados',
            color: 'from-green-500 to-emerald-500'
        }
    ];

    const benefits = [
        'Cumplimiento Ley 19.628 (Protección de datos)',
        'Integración completa con Google Workspace',
        'Encriptación TLS en tránsito y en reposo',
        'Logs de auditoría para cada modificación',
        'Gestión multitenant (múltiples clientes)',
        'Acceso desde cualquier dispositivo (PWA)'
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative overflow-hidden py-20 px-4 sm:px-6 lg:px-8">
                {/* Animated Background */}
                <div className="absolute inset-0 -z-10">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-900/10 via-slate-100 to-primary-900/10" />
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                </div>

                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center"
                    >
                        {/* Logo/Brand */}
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-3 mb-8"
                        >
                            <div className="p-3 bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl shadow-xl">
                                <Shield className="w-10 h-10 text-white" />
                            </div>
                            <div className="text-left">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                                    Compliance Pro
                                </h1>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Ávila Elgueta</p>
                            </div>
                        </motion.div>

                        {/* Headline */}
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 text-balance"
                        >
                            Gestión de Cumplimiento
                            <br />
                            <span className="bg-gradient-to-r from-primary-900 to-primary-700 bg-clip-text text-transparent">
                                Penal y Laboral
                            </span>
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                            className="text-xl sm:text-2xl text-slate-600 dark:text-slate-300 mb-12 max-w-3xl mx-auto text-balance"
                        >
                            Plataforma SaaS profesional para automatizar el cumplimiento normativo,
                            capacitación y generación de reportes
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                        >
                            <Link href="/auth/login" className="btn-primary inline-flex items-center gap-2">
                                Iniciar Sesión
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <Link href="/demo" className="btn-secondary inline-flex items-center gap-2">
                                Ver Demo
                                <Users className="w-5 h-5" />
                            </Link>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-16"
                    >
                        <h3 className="text-4xl font-bold mb-4">Módulos Core</h3>
                        <p className="text-xl text-slate-600 dark:text-slate-300">
                            Todo lo que necesitas para gestionar el cumplimiento normativo
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="glass-card p-6 group"
                            >
                                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} p-3 mb-4 group-hover:scale-110 transition-transform duration-300`}>
                                    <feature.icon className="w-full h-full text-white" />
                                </div>
                                <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
                                <p className="text-slate-600 dark:text-slate-300">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-900">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h3 className="text-4xl font-bold mb-6">
                                Seguridad y Cumplimiento Garantizado
                            </h3>
                            <p className="text-xl text-slate-600 dark:text-slate-300 mb-8">
                                Diseñado para cumplir con los más altos estándares de seguridad
                                y protección de datos personales
                            </p>
                            <div className="space-y-4">
                                {benefits.map((benefit, index) => (
                                    <motion.div
                                        key={benefit}
                                        initial={{ opacity: 0, x: -20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.4, delay: index * 0.1 }}
                                        className="flex items-start gap-3"
                                    >
                                        <CheckCircle2 className="w-6 h-6 text-success-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-lg text-slate-700 dark:text-slate-200">{benefit}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="grid grid-cols-2 gap-4"
                        >
                            <div className="glass-card p-6 text-center">
                                <Lock className="w-12 h-12 mx-auto mb-3 text-primary-600" />
                                <h4 className="font-semibold mb-2">Encriptación TLS</h4>
                                <p className="text-sm text-slate-600 dark:text-slate-300">
                                    Datos protegidos en tránsito y reposo
                                </p>
                            </div>
                            <div className="glass-card p-6 text-center">
                                <Cloud className="w-12 h-12 mx-auto mb-3 text-primary-700" />
                                <h4 className="font-semibold mb-2">Google Cloud</h4>
                                <p className="text-sm text-slate-600 dark:text-slate-300">
                                    Infraestructura empresarial
                                </p>
                            </div>
                            <div className="glass-card p-6 text-center">
                                <Shield className="w-12 h-12 mx-auto mb-3 text-success-600" />
                                <h4 className="font-semibold mb-2">Ley 19.628</h4>
                                <p className="text-sm text-slate-600 dark:text-slate-300">
                                    Cumplimiento normativo
                                </p>
                            </div>
                            <div className="glass-card p-6 text-center">
                                <FileText className="w-12 h-12 mx-auto mb-3 text-orange-600" />
                                <h4 className="font-semibold mb-2">Auditoría</h4>
                                <p className="text-sm text-slate-600 dark:text-slate-300">
                                    Logs de todas las acciones
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-4xl mx-auto text-center"
                >
                    <div className="glass-card p-12">
                        <h3 className="text-4xl font-bold mb-4">
                            ¿Listo para transformar tu gestión de cumplimiento?
                        </h3>
                        <p className="text-xl text-slate-600 dark:text-slate-300 mb-8">
                            Únete a las empresas que confían en Compliance Pro
                        </p>
                        <Link href="/auth/login" className="btn-primary inline-flex items-center gap-2">
                            Comenzar Ahora
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto text-center text-slate-600 dark:text-slate-400">
                    <p>© 2026 Ávila Elgueta. Todos los derechos reservados.</p>
                </div>
            </footer>
        </div>
    );
}
