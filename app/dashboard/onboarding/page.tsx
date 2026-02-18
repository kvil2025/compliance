'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTenant } from '@/contexts/TenantContext';
import { motion } from 'framer-motion';
import {
    ClipboardCheck,
    Plus,
    FileText,
    TrendingUp,
    AlertCircle,
    CheckCircle2,
    Clock,
    Search,
    ChevronRight,
} from 'lucide-react';
import Link from 'next/link';

// ═══════════════════════════════════════════════════════════
// DEMO DATA — Evaluaciones de ejemplo por tenant
// ═══════════════════════════════════════════════════════════
interface ChecklistSummary {
    id: string;
    tenantId: string;
    createdAt: Date;
    status: string;
    completionPercentage: number;
    totalItems: number;
    compliantItems: number;
    answeredItems: number;
    complianceScore: number;
    createdBy: string;
}

const DEMO_CHECKLISTS: ChecklistSummary[] = [
    // Tenant 1 - Minera Los Andes
    {
        id: 'checklist-001',
        tenantId: 'tenant-001',
        createdAt: new Date('2026-02-10'),
        status: 'completed',
        completionPercentage: 100,
        totalItems: 20,
        compliantItems: 14,
        answeredItems: 20,
        complianceScore: 70,
        createdBy: 'Romina Ulloa',
    },
    {
        id: 'checklist-002',
        tenantId: 'tenant-001',
        createdAt: new Date('2026-01-15'),
        status: 'completed',
        completionPercentage: 100,
        totalItems: 20,
        compliantItems: 11,
        answeredItems: 20,
        complianceScore: 55,
        createdBy: 'Romina Ulloa',
    },
    {
        id: 'checklist-003',
        tenantId: 'tenant-001',
        createdAt: new Date('2026-02-16'),
        status: 'in_progress',
        completionPercentage: 65,
        totalItems: 20,
        compliantItems: 10,
        answeredItems: 13,
        complianceScore: 77,
        createdBy: 'Carlos Ávila',
    },
    // Tenant 2 - Constructora Sur
    {
        id: 'checklist-004',
        tenantId: 'tenant-002',
        createdAt: new Date('2026-02-08'),
        status: 'completed',
        completionPercentage: 100,
        totalItems: 20,
        compliantItems: 9,
        answeredItems: 20,
        complianceScore: 45,
        createdBy: 'Pedro Soto Vargas',
    },
    {
        id: 'checklist-005',
        tenantId: 'tenant-002',
        createdAt: new Date('2026-02-14'),
        status: 'in_progress',
        completionPercentage: 40,
        totalItems: 20,
        compliantItems: 5,
        answeredItems: 8,
        complianceScore: 62,
        createdBy: 'Pedro Soto Vargas',
    },
    // Tenant 3 - Transportes Norte
    {
        id: 'checklist-006',
        tenantId: 'tenant-003',
        createdAt: new Date('2026-02-01'),
        status: 'completed',
        completionPercentage: 100,
        totalItems: 20,
        compliantItems: 12,
        answeredItems: 20,
        complianceScore: 60,
        createdBy: 'Fernando Rivas',
    },
];

export default function OnboardingPage() {
    const { selectedTenant: tenant } = useTenant();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in_progress'>('all');

    const checklists = useMemo(() => {
        if (!tenant) return [];
        return DEMO_CHECKLISTS
            .filter(c => c.tenantId === tenant.id)
            .filter(c => statusFilter === 'all' || c.status === statusFilter)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }, [tenant, statusFilter]);

    const allTenantChecklists = useMemo(() => {
        if (!tenant) return [];
        return DEMO_CHECKLISTS.filter(c => c.tenantId === tenant.id);
    }, [tenant]);

    const stats = [
        {
            name: 'Evaluaciones Totales',
            value: allTenantChecklists.length.toString(),
            icon: FileText,
            color: 'text-blue-600',
            bg: 'bg-blue-100',
        },
        {
            name: 'En Progreso',
            value: allTenantChecklists.filter(c => c.status === 'in_progress').length.toString(),
            icon: Clock,
            color: 'text-yellow-600',
            bg: 'bg-yellow-100',
        },
        {
            name: 'Completadas',
            value: allTenantChecklists.filter(c => c.status === 'completed').length.toString(),
            icon: CheckCircle2,
            color: 'text-green-600',
            bg: 'bg-green-100',
        },
        {
            name: 'Promedio Cumplimiento',
            value: allTenantChecklists.length > 0
                ? `${Math.round(allTenantChecklists.reduce((acc, c) => acc + c.complianceScore, 0) / allTenantChecklists.length)}%`
                : '0%',
            icon: TrendingUp,
            color: 'text-primary-600',
            bg: 'bg-primary-100',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">
                        Onboarding Inteligente
                    </h1>
                    <p className="text-slate-600">
                        Evalúa y gestiona las brechas de cumplimiento de {tenant?.name || 'tu empresa'}
                    </p>
                </div>
                <Link
                    href="/dashboard/onboarding/new"
                    className="btn-primary inline-flex items-center gap-2 justify-center"
                >
                    <Plus className="w-5 h-5" />
                    <span>Nueva Evaluación</span>
                </Link>
            </div>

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

            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Buscar evaluaciones..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    {(['all', 'completed', 'in_progress'] as const).map(filter => (
                        <button
                            key={filter}
                            onClick={() => setStatusFilter(filter)}
                            className={`px-4 py-3 rounded-xl font-medium text-sm transition-all ${statusFilter === filter
                                ? 'bg-primary-900 text-white shadow-lg'
                                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                                }`}
                        >
                            {filter === 'all' ? 'Todas' : filter === 'completed' ? 'Completadas' : 'En Progreso'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Checklists List */}
            <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Evaluaciones Recientes</h2>

                {checklists.length === 0 ? (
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
                    <div className="space-y-4">
                        {checklists.map((checklist, index) => (
                            <motion.div
                                key={checklist.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Link
                                    href={`/dashboard/onboarding/${checklist.id}`}
                                    className="glass-card p-6 hover:shadow-xl transition-all duration-300 flex items-center gap-6 group"
                                >
                                    <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <ClipboardCheck className="w-7 h-7 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-900 transition-colors">
                                                Evaluación — {checklist.createdAt.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })}
                                            </h3>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${checklist.status === 'completed'
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-yellow-100 text-yellow-700'
                                                    }`}
                                            >
                                                {checklist.status === 'completed' ? 'Completada' : 'En Progreso'}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500 mb-3">
                                            Creada por {checklist.createdBy} · {checklist.compliantItems} de {checklist.totalItems} items cumplidos
                                        </p>
                                        <div className="flex items-center gap-6">
                                            <div className="flex-1 max-w-md">
                                                <div className="flex items-center justify-between text-sm mb-1">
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
                                            <div className="text-right flex-shrink-0">
                                                <p className="text-sm text-slate-500">Score</p>
                                                <p className={`text-xl font-bold ${checklist.complianceScore >= 70 ? 'text-green-600' :
                                                    checklist.complianceScore >= 50 ? 'text-yellow-600' : 'text-red-600'
                                                    }`}>
                                                    {Math.round(checklist.complianceScore)}%
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-primary-900 transition-colors flex-shrink-0" />
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
