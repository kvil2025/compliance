'use client';

import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import {
    ClipboardCheck,
    BookOpen,
    BookMarked,
    FileText,
    TrendingUp,
    Users,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';

const stats = [
    { name: 'Brechas Identificadas', value: '12', icon: AlertCircle, color: 'text-warning-600', bg: 'bg-warning-100' },
    { name: 'Reuniones Registradas', value: '8', icon: BookOpen, color: 'text-primary-600', bg: 'bg-primary-100' },
    { name: 'Cursos Completados', value: '24', icon: CheckCircle2, color: 'text-success-600', bg: 'bg-success-100' },
    { name: 'Reportes Generados', value: '3', icon: FileText, color: 'text-secondary-600', bg: 'bg-secondary-100' },
];

const modules = [
    {
        name: 'Onboarding Inteligente',
        description: 'Evalúa brechas de cumplimiento con checklist automatizado',
        icon: ClipboardCheck,
        href: '/dashboard/onboarding',
        color: 'from-blue-600 to-blue-700',
        progress: 65,
    },
    {
        name: 'Bitácora Digital',
        description: 'Registra reuniones quincenales y evidencias',
        icon: BookOpen,
        href: '/dashboard/bitacora',
        color: 'from-red-600 to-red-700',
        progress: 80,
    },
    {
        name: 'Academia E-learning',
        description: 'Capacita a tu equipo con cursos certificados',
        icon: BookMarked,
        href: '/dashboard/academia',
        color: 'from-orange-600 to-orange-700',
        progress: 45,
    },
    {
        name: 'Reporting Automático',
        description: 'Genera informes PDF mensuales automatizados',
        icon: FileText,
        href: '/dashboard/reportes',
        color: 'from-green-600 to-green-700',
        progress: 30,
    },
];

export default function DashboardPage() {
    const { userProfile } = useAuth();

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-8">
                    {/* Welcome Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-6 lg:p-8"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                                    ¡Bienvenido de vuelta! 👋
                                </h1>
                                <p className="text-slate-600">
                                    Aquí tienes un resumen de tu gestión de cumplimiento
                                </p>
                            </div>
                            <div className="hidden lg:block">
                                <div className="flex items-center gap-2 px-4 py-2 bg-success-100 text-success-700 rounded-full">
                                    <TrendingUp className="w-4 h-4" />
                                    <span className="text-sm font-medium">+15% este mes</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                        {stats.map((stat, index) => {
                            const Icon = stat.icon;
                            return (
                                <motion.div
                                    key={stat.name}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="glass-card p-6 hover:shadow-xl transition-shadow duration-300"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
                                            <Icon className={`w-6 h-6 ${stat.color}`} />
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</p>
                                    <p className="text-sm text-slate-600">{stat.name}</p>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Modules Grid */}
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Módulos Core</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {modules.map((module, index) => {
                                const Icon = module.icon;
                                return (
                                    <motion.a
                                        key={module.name}
                                        href={module.href}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4 + index * 0.1 }}
                                        className="glass-card p-6 hover:shadow-xl transition-all duration-300 group cursor-pointer"
                                    >
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className={`w-14 h-14 bg-gradient-to-br ${module.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                                                <Icon className="w-8 h-8 text-white" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-primary-900 transition-colors">
                                                    {module.name}
                                                </h3>
                                                <p className="text-sm text-slate-600">{module.description}</p>
                                            </div>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-600">Progreso</span>
                                                <span className="font-medium text-slate-900">{module.progress}%</span>
                                            </div>
                                            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${module.progress}%` }}
                                                    transition={{ delay: 0.6 + index * 0.1, duration: 0.8 }}
                                                    className={`h-full bg-gradient-to-r ${module.color} rounded-full`}
                                                />
                                            </div>
                                        </div>
                                    </motion.a>
                                );
                            })}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        className="glass-card p-6 lg:p-8"
                    >
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Acciones Rápidas</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <button className="btn-primary text-left">
                                <ClipboardCheck className="w-5 h-5 mb-2" />
                                <span className="block font-medium">Nueva Evaluación</span>
                                <span className="block text-sm opacity-80">Iniciar onboarding</span>
                            </button>
                            <button className="btn-primary bg-gradient-to-r from-red-600 to-red-700 shadow-lg shadow-red-500/30 text-left">
                                <BookOpen className="w-5 h-5 mb-2" />
                                <span className="block font-medium">Registrar Reunión</span>
                                <span className="block text-sm opacity-80">Nueva bitácora</span>
                            </button>
                            <button className="btn-primary bg-gradient-to-r from-green-600 to-green-700 shadow-lg shadow-green-500/30 text-left">
                                <FileText className="w-5 h-5 mb-2" />
                                <span className="block font-medium">Generar Reporte</span>
                                <span className="block text-sm opacity-80">Informe mensual</span>
                            </button>
                        </div>
                    </motion.div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
