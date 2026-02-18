'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Lazy-load heavy dependencies
import dynamic from 'next/dynamic';

const MotionDiv = dynamic(
    () => import('framer-motion').then(mod => {
        const { motion } = mod;
        return { default: motion.div };
    }),
    { ssr: false, loading: () => <div /> }
);

const MotionH2 = dynamic(
    () => import('framer-motion').then(mod => {
        const { motion } = mod;
        return { default: motion.h2 };
    }),
    { ssr: false, loading: () => <div /> }
);

const MotionP = dynamic(
    () => import('framer-motion').then(mod => {
        const { motion } = mod;
        return { default: motion.p };
    }),
    { ssr: false, loading: () => <div /> }
);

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

function AuthRedirect() {
    const router = useRouter();
    const [checked, setChecked] = useState(false);

    useEffect(() => {
        // Dynamically import auth to avoid blocking render
        import('@/contexts/AuthContext').then(({ useAuth }) => {
            // This hook can only be used inside the provider context
            // so we handle errors gracefully
        }).catch(() => {
            // Auth not available, show landing page
        });
        setChecked(true);
    }, []);

    return null;
}

export default function HomePage() {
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
            color: 'from-orange-600 to-red-500'
        },
        {
            icon: GraduationCap,
            title: 'Academia E-learning',
            description: 'Capacitación con videos y evaluaciones certificadas',
            color: 'from-purple-500 to-pink-500'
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
                </div>

                <div className="max-w-7xl mx-auto">
                    <div className="text-center">
                        {/* Logo/Brand */}
                        <div className="inline-flex items-center gap-3 mb-8 animate-fade-in">
                            <div className="p-3 bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl shadow-xl">
                                <Shield className="w-10 h-10 text-white" />
                            </div>
                            <div className="text-left">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                                    Compliance Pro
                                </h1>
                                <p className="text-sm text-slate-600">Ávila Elgueta</p>
                            </div>
                        </div>

                        {/* Headline */}
                        <h2 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 text-balance animate-slide-up">
                            Gestión de Cumplimiento
                            <br />
                            <span className="bg-gradient-to-r from-primary-900 to-primary-700 bg-clip-text text-transparent">
                                Penal y Laboral
                            </span>
                        </h2>

                        <p className="text-xl sm:text-2xl text-slate-600 mb-12 max-w-3xl mx-auto text-balance animate-slide-up"
                            style={{ animationDelay: '0.1s' }}>
                            Plataforma SaaS profesional para automatizar el cumplimiento normativo,
                            capacitación y generación de reportes
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up"
                            style={{ animationDelay: '0.2s' }}>
                            <Link href="/login" className="btn-primary inline-flex items-center gap-2">
                                Iniciar Sesión
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <Link href="/test" className="btn-secondary inline-flex items-center gap-2">
                                Ver Demo
                                <Users className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h3 className="text-4xl font-bold mb-4">Módulos Core</h3>
                        <p className="text-xl text-slate-600">
                            Todo lo que necesitas para gestionar el cumplimiento normativo
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => (
                            <div
                                key={feature.title}
                                className="glass-card p-6 group animate-slide-up"
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} p-3 mb-4 group-hover:scale-110 transition-transform duration-300`}>
                                    <feature.icon className="w-full h-full text-white" />
                                </div>
                                <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
                                <p className="text-slate-600">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <h3 className="text-4xl font-bold mb-6">
                                Seguridad y Cumplimiento Garantizado
                            </h3>
                            <p className="text-xl text-slate-600 mb-8">
                                Diseñado para cumplir con los más altos estándares de seguridad
                                y protección de datos personales
                            </p>
                            <div className="space-y-4">
                                {benefits.map((benefit, index) => (
                                    <div
                                        key={benefit}
                                        className="flex items-start gap-3 animate-slide-up"
                                        style={{ animationDelay: `${index * 0.1}s` }}
                                    >
                                        <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-lg text-slate-700">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="glass-card p-6 text-center">
                                <Lock className="w-12 h-12 mx-auto mb-3 text-primary-600" />
                                <h4 className="font-semibold mb-2">Encriptación TLS</h4>
                                <p className="text-sm text-slate-600">
                                    Datos protegidos en tránsito y reposo
                                </p>
                            </div>
                            <div className="glass-card p-6 text-center">
                                <Cloud className="w-12 h-12 mx-auto mb-3 text-primary-700" />
                                <h4 className="font-semibold mb-2">Google Cloud</h4>
                                <p className="text-sm text-slate-600">
                                    Infraestructura empresarial
                                </p>
                            </div>
                            <div className="glass-card p-6 text-center">
                                <Shield className="w-12 h-12 mx-auto mb-3 text-green-600" />
                                <h4 className="font-semibold mb-2">Ley 19.628</h4>
                                <p className="text-sm text-slate-600">
                                    Cumplimiento normativo
                                </p>
                            </div>
                            <div className="glass-card p-6 text-center">
                                <FileText className="w-12 h-12 mx-auto mb-3 text-orange-600" />
                                <h4 className="font-semibold mb-2">Auditoría</h4>
                                <p className="text-sm text-slate-600">
                                    Logs de todas las acciones
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="glass-card p-12">
                        <h3 className="text-4xl font-bold mb-4">
                            ¿Listo para transformar tu gestión de cumplimiento?
                        </h3>
                        <p className="text-xl text-slate-600 mb-8">
                            Únete a las empresas que confían en Compliance Pro
                        </p>
                        <Link href="/login" className="btn-primary inline-flex items-center gap-2">
                            Comenzar Ahora
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-slate-200">
                <div className="max-w-7xl mx-auto text-center text-slate-600">
                    <p>© 2026 Ávila Elgueta. Todos los derechos reservados.</p>
                </div>
            </footer>
        </div>
    );
}
