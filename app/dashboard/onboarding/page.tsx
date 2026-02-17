'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { motion } from 'framer-motion';
import {
    ClipboardCheck,
    Plus,
    FileText,
    TrendingUp,
    AlertCircle,
    CheckCircle2,
    Clock
} from 'lucide-react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';

interface ChecklistSummary {
    id: string;
    createdAt: Date;
    status: string;
    completionPercentage: number;
    totalItems: number;
    compliantItems: number;
}

export default function OnboardingPage() {
    const { userProfile } = useAuth();
    const [checklists, setChecklists] = useState<ChecklistSummary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChecklists = async () => {
            if (!userProfile?.uid) {
                setLoading(false);
                return;
            }

            try {
                const tenantId = userProfile.tenantId || userProfile.uid;
                const q = query(
                    collection(db, 'onboarding_checklists'),
                    where('tenantId', '==', tenantId),
                    orderBy('createdAt', 'desc')
                );

                const snapshot = await getDocs(q);
                const checklistData = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                    createdAt: doc.data().createdAt?.toDate() || new Date(),
                })) as ChecklistSummary[];

                setChecklists(checklistData);
            } catch (error) {
                console.error('Error fetching checklists:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchChecklists();
    }, [userProfile]);

    const stats = [
        {
            name: 'Evaluaciones Totales',
            value: checklists.length.toString(),
            icon: FileText,
            color: 'text-blue-600',
            bg: 'bg-blue-100',
        },
        {
            name: 'En Progreso',
            value: checklists.filter(c => c.status === 'in_progress').length.toString(),
            icon: Clock,
            color: 'text-yellow-600',
            bg: 'bg-yellow-100',
        },
        {
            name: 'Completadas',
            value: checklists.filter(c => c.status === 'completed').length.toString(),
            icon: CheckCircle2,
            color: 'text-green-600',
            bg: 'bg-green-100',
        },
        {
            name: 'Promedio Cumplimiento',
            value: checklists.length > 0
                ? `${Math.round(checklists.reduce((acc, c) => acc + c.completionPercentage, 0) / checklists.length)}%`
                : '0%',
            icon: TrendingUp,
            color: 'text-primary-600',
            bg: 'bg-primary-100',
        },
    ];

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-8">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 mb-2">
                                Onboarding Inteligente
                            </h1>
                            <p className="text-slate-600">
                                Evalúa y gestiona las brechas de cumplimiento normativo
                            </p>
                        </div>
                        <Link
                            href="/dashboard/onboarding/new"
                            className="btn-primary inline-flex items-center gap-2 justify-center"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Nueva Evaluación</span>
                        </Link>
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
                                    className="glass-card p-6"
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

                    {/* Info Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-l-4 border-blue-600"
                    >
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                <ClipboardCheck className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-slate-900 mb-2">
                                    ¿Qué es el Onboarding Inteligente?
                                </h3>
                                <p className="text-slate-700 mb-4">
                                    El módulo de Onboarding te permite realizar una evaluación completa del estado de cumplimiento
                                    normativo de tu empresa. A través de un checklist categorizado, podrás identificar brechas,
                                    priorizar acciones y generar un plan de acción.
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-sm text-slate-700">Checklist categorizado por áreas</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-sm text-slate-700">Cálculo automático de score</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-sm text-slate-700">Priorización de brechas</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-sm text-slate-700">Exportación a PDF</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Checklists List */}
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Evaluaciones Recientes</h2>

                        {loading ? (
                            <div className="glass-card p-12 text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900 mx-auto mb-4"></div>
                                <p className="text-slate-600">Cargando evaluaciones...</p>
                            </div>
                        ) : checklists.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-card p-12 text-center"
                            >
                                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <AlertCircle className="w-10 h-10 text-slate-400" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">
                                    No hay evaluaciones todavía
                                </h3>
                                <p className="text-slate-600 mb-6">
                                    Comienza creando tu primera evaluación de cumplimiento
                                </p>
                                <Link
                                    href="/dashboard/onboarding/new"
                                    className="btn-primary inline-flex items-center gap-2"
                                >
                                    <Plus className="w-5 h-5" />
                                    <span>Crear Primera Evaluación</span>
                                </Link>
                            </motion.div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {checklists.map((checklist, index) => (
                                    <motion.div
                                        key={checklist.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <Link
                                            href={`/dashboard/onboarding/${checklist.id}`}
                                            className="glass-card p-6 hover:shadow-xl transition-all duration-300 block group"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                                                        <ClipboardCheck className="w-6 h-6 text-white" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-900 transition-colors">
                                                            Evaluación {checklist.createdAt.toLocaleDateString('es-CL')}
                                                        </h3>
                                                        <p className="text-sm text-slate-500">
                                                            {checklist.compliantItems} de {checklist.totalItems} cumplidos
                                                        </p>
                                                    </div>
                                                </div>
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${checklist.status === 'completed'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-yellow-100 text-yellow-700'
                                                        }`}
                                                >
                                                    {checklist.status === 'completed' ? 'Completada' : 'En Progreso'}
                                                </span>
                                            </div>

                                            {/* Progress Bar */}
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-slate-600">Progreso</span>
                                                    <span className="font-medium text-slate-900">
                                                        {Math.round(checklist.completionPercentage)}%
                                                    </span>
                                                </div>
                                                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-blue-600 to-blue-700 rounded-full transition-all duration-500"
                                                        style={{ width: `${checklist.completionPercentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
