'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Download,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    MinusCircle,
    Clock,
    FileText,
    Target
} from 'lucide-react';
import { ComplianceCategory, ItemStatus, Priority } from '@/types';
import { CATEGORY_LABELS, CATEGORY_COLORS, PRIORITY_LABELS, ONBOARDING_QUESTIONS } from '@/lib/onboarding-questions';
import Link from 'next/link';

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════
interface ChecklistItem {
    id: string;
    category: ComplianceCategory;
    question: string;
    description: string;
    priority: Priority;
    status: ItemStatus;
    notes: string;
}

interface ChecklistData {
    id: string;
    tenantId: string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
    status: string;
    items: ChecklistItem[];
    totalItems: number;
    answeredItems: number;
    compliantItems: number;
    completionPercentage: number;
    complianceScore: number;
}

// ═══════════════════════════════════════════════════════════
// DEMO DATA — Resultados de evaluación pre-cargados
// ═══════════════════════════════════════════════════════════
function generateDemoChecklist(checklistId: string, tenantId: string): ChecklistData | null {
    const configs: Record<string, { date: Date; statuses: ItemStatus[]; createdBy: string }> = {
        'checklist-001': {
            date: new Date('2026-02-10'),
            createdBy: 'Romina Ulloa',
            statuses: [
                ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.PARTIAL,
                ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT,
                ItemStatus.PARTIAL, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT,
                ItemStatus.COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT,
            ],
        },
        'checklist-002': {
            date: new Date('2026-01-15'),
            createdBy: 'Romina Ulloa',
            statuses: [
                ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT,
                ItemStatus.COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT,
                ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.PARTIAL, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT,
                ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT,
            ],
        },
        'checklist-003': {
            date: new Date('2026-02-16'),
            createdBy: 'Carlos Ávila',
            statuses: [
                ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT,
                ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT,
                ItemStatus.COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT, ItemStatus.PENDING, ItemStatus.PENDING,
                ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING,
            ],
        },
        'checklist-004': {
            date: new Date('2026-02-08'),
            createdBy: 'Pedro Soto Vargas',
            statuses: [
                ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT,
                ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT,
                ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT,
                ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT,
            ],
        },
        'checklist-005': {
            date: new Date('2026-02-14'),
            createdBy: 'Pedro Soto Vargas',
            statuses: [
                ItemStatus.COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT,
                ItemStatus.COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT, ItemStatus.PENDING, ItemStatus.PENDING,
                ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING,
                ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING, ItemStatus.PENDING,
            ],
        },
        'checklist-006': {
            date: new Date('2026-02-01'),
            createdBy: 'Fernando Rivas',
            statuses: [
                ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.PARTIAL,
                ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT,
                ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.PARTIAL, ItemStatus.COMPLIANT,
                ItemStatus.COMPLIANT, ItemStatus.NON_COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT, ItemStatus.COMPLIANT,
            ],
        },
    };

    const config = configs[checklistId];
    if (!config) return null;

    const demoNotes: Record<string, string> = {
        [ItemStatus.NON_COMPLIANT]: 'Se requiere implementación urgente. Plan de acción en desarrollo.',
        [ItemStatus.PARTIAL]: 'Implementación parcial. Se requiere completar la documentación faltante.',
    };

    const questions = ONBOARDING_QUESTIONS.slice(0, 20); // Ensure we only use 20
    const items: ChecklistItem[] = questions.map((q, i) => ({
        id: q.id,
        category: q.category,
        question: q.question,
        description: q.description,
        priority: q.priority,
        status: config.statuses[i] || ItemStatus.PENDING,
        notes: demoNotes[config.statuses[i]] || '',
    }));

    const answeredItems = items.filter(i => i.status !== ItemStatus.PENDING).length;
    const compliantItems = items.filter(i => i.status === ItemStatus.COMPLIANT).length;

    return {
        id: checklistId,
        tenantId,
        createdBy: config.createdBy,
        createdAt: config.date,
        updatedAt: config.date,
        status: items.every(i => i.status !== ItemStatus.PENDING) ? 'completed' : 'in_progress',
        items,
        totalItems: items.length,
        answeredItems,
        compliantItems,
        completionPercentage: (answeredItems / items.length) * 100,
        complianceScore: answeredItems > 0 ? (compliantItems / answeredItems) * 100 : 0,
    };
}

export default function OnboardingResultsPage() {
    const params = useParams();
    const router = useRouter();
    const { selectedTenant: tenant } = useTenant();
    const [exporting, setExporting] = useState(false);
    const [activeCategory, setActiveCategory] = useState<ComplianceCategory>(ComplianceCategory.PENAL);

    const checklist = useMemo(() => {
        if (!params.id || typeof params.id !== 'string' || !tenant) return null;
        return generateDemoChecklist(params.id, tenant.id);
    }, [params.id, tenant]);

    const handleExportPDF = () => {
        if (!checklist) return;

        setExporting(true);
        try {
            // DEMO: Simulate PDF generation
            setTimeout(() => {
                alert(`PDF generado para evaluación del ${checklist.createdAt.toLocaleDateString('es-CL')} (demo)`);
                setExporting(false);
            }, 1500);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Error al generar el PDF. Por favor intenta de nuevo.');
            setExporting(false);
        }
    };

    if (!checklist) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FileText className="w-10 h-10 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">
                        Evaluación no encontrada
                    </h3>
                    <p className="text-slate-600 mb-6">
                        La evaluación solicitada no existe o fue eliminada
                    </p>
                    <Link
                        href="/dashboard/onboarding"
                        className="btn-primary inline-flex items-center gap-2"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>Volver al listado</span>
                    </Link>
                </div>
            </div>
        );
    }

    // Calculate category scores
    const categoryScores = Object.values(ComplianceCategory).map(category => {
        const categoryItems = checklist.items.filter(item => item.category === category);
        const answeredItems = categoryItems.filter(item => item.status !== ItemStatus.PENDING);
        const compliantItems = categoryItems.filter(item => item.status === ItemStatus.COMPLIANT);

        return {
            category,
            total: categoryItems.length,
            answered: answeredItems.length,
            compliant: compliantItems.length,
            score: answeredItems.length > 0 ? (compliantItems.length / answeredItems.length) * 100 : 0,
        };
    });

    // Get gaps (non-compliant items)
    const gaps = checklist.items.filter(
        item => item.status === ItemStatus.NON_COMPLIANT || item.status === ItemStatus.PARTIAL
    );

    // Sort gaps by priority
    const priorityOrder = { [Priority.HIGH]: 0, [Priority.MEDIUM]: 1, [Priority.LOW]: 2 };
    const sortedGaps = [...gaps].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    const getStatusIcon = (status: ItemStatus) => {
        switch (status) {
            case ItemStatus.COMPLIANT:
                return <CheckCircle2 className="w-5 h-5 text-green-600" />;
            case ItemStatus.PARTIAL:
                return <MinusCircle className="w-5 h-5 text-yellow-600" />;
            case ItemStatus.NON_COMPLIANT:
                return <XCircle className="w-5 h-5 text-red-600" />;
            case ItemStatus.PENDING:
                return <Clock className="w-5 h-5 text-slate-400" />;
        }
    };

    const getStatusLabel = (status: ItemStatus) => {
        switch (status) {
            case ItemStatus.COMPLIANT:
                return 'Cumple';
            case ItemStatus.PARTIAL:
                return 'Parcial';
            case ItemStatus.NON_COMPLIANT:
                return 'No Cumple';
            case ItemStatus.PENDING:
                return 'Pendiente';
        }
    };

    const getStatusColor = (status: ItemStatus) => {
        switch (status) {
            case ItemStatus.COMPLIANT:
                return 'bg-green-100 text-green-700';
            case ItemStatus.PARTIAL:
                return 'bg-yellow-100 text-yellow-700';
            case ItemStatus.NON_COMPLIANT:
                return 'bg-red-100 text-red-700';
            case ItemStatus.PENDING:
                return 'bg-slate-100 text-slate-700';
        }
    };

    const categoryItems = checklist.items.filter(item => item.category === activeCategory);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        href="/dashboard/onboarding"
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-6 h-6 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Resultados de Evaluación</h1>
                        <p className="text-slate-600">
                            Creada el {checklist.createdAt.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })} por {checklist.createdBy}
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleExportPDF}
                    disabled={exporting}
                    className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Download className="w-5 h-5" />
                    <span>{exporting ? 'Generando PDF...' : 'Exportar PDF'}</span>
                </button>
            </div>

            {/* Overall Score Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-8 bg-gradient-to-br from-blue-50 to-cyan-50"
            >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="text-center">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center">
                            <Target className="w-10 h-10 text-white" />
                        </div>
                        <p className="text-sm text-slate-600 mb-1">Score General</p>
                        <p className="text-4xl font-bold text-slate-900">
                            {Math.round(checklist.complianceScore)}%
                        </p>
                    </div>
                    <div className="text-center">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                            <CheckCircle2 className="w-10 h-10 text-green-600" />
                        </div>
                        <p className="text-sm text-slate-600 mb-1">Cumplimiento</p>
                        <p className="text-4xl font-bold text-green-600">{checklist.compliantItems}</p>
                        <p className="text-sm text-slate-500">de {checklist.answeredItems}</p>
                    </div>
                    <div className="text-center">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                            <AlertTriangle className="w-10 h-10 text-red-600" />
                        </div>
                        <p className="text-sm text-slate-600 mb-1">Brechas</p>
                        <p className="text-4xl font-bold text-red-600">{gaps.length}</p>
                        <p className="text-sm text-slate-500">identificadas</p>
                    </div>
                    <div className="text-center">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                            <FileText className="w-10 h-10 text-blue-600" />
                        </div>
                        <p className="text-sm text-slate-600 mb-1">Progreso</p>
                        <p className="text-4xl font-bold text-blue-600">
                            {Math.round(checklist.completionPercentage)}%
                        </p>
                        <p className="text-sm text-slate-500">{checklist.answeredItems} de {checklist.totalItems}</p>
                    </div>
                </div>
            </motion.div>

            {/* Category Scores */}
            <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Cumplimiento por Categoría</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categoryScores.map((cat, index) => (
                        <motion.div
                            key={cat.category}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-medium text-slate-900">{CATEGORY_LABELS[cat.category]}</h3>
                                {cat.score >= 70 ? (
                                    <TrendingUp className="w-5 h-5 text-green-600" />
                                ) : (
                                    <TrendingDown className="w-5 h-5 text-red-600" />
                                )}
                            </div>
                            <div className="mb-4">
                                <div className="flex items-baseline gap-2">
                                    <span className={`text-3xl font-bold ${cat.score >= 70 ? 'text-green-600' : 'text-red-600'}`}>
                                        {Math.round(cat.score)}%
                                    </span>
                                </div>
                                <p className="text-sm text-slate-500 mt-1">
                                    {cat.compliant} de {cat.answered} cumplidos
                                </p>
                            </div>
                            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                    className={`h-full bg-gradient-to-r ${CATEGORY_COLORS[cat.category]} transition-all duration-500`}
                                    style={{ width: `${cat.score}%` }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Gaps Section */}
            {gaps.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">
                        Brechas Identificadas ({gaps.length})
                    </h2>
                    <div className="space-y-4">
                        {sortedGaps.map((gap, index) => (
                            <motion.div
                                key={gap.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="glass-card p-6"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="flex-shrink-0">
                                        {getStatusIcon(gap.status)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between gap-4 mb-2">
                                            <h3 className="text-lg font-medium text-slate-900">{gap.question}</h3>
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${gap.priority === Priority.HIGH
                                                        ? 'bg-red-100 text-red-700'
                                                        : gap.priority === Priority.MEDIUM
                                                            ? 'bg-yellow-100 text-yellow-700'
                                                            : 'bg-blue-100 text-blue-700'
                                                        }`}
                                                >
                                                    Prioridad {PRIORITY_LABELS[gap.priority]}
                                                </span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(gap.status)}`}>
                                                    {getStatusLabel(gap.status)}
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-sm text-slate-600 mb-3">{gap.description}</p>
                                        <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                                            <span className="px-2 py-1 bg-slate-100 rounded">
                                                {CATEGORY_LABELS[gap.category]}
                                            </span>
                                        </div>
                                        {gap.notes && (
                                            <div className="mt-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                                <p className="text-sm font-medium text-slate-700 mb-1">Notas:</p>
                                                <p className="text-sm text-slate-600">{gap.notes}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Detailed Results by Category */}
            <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Resultados Detallados</h2>

                {/* Category Tabs */}
                <div className="glass-card p-2 mb-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                        {Object.values(ComplianceCategory).map(category => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`p-4 rounded-xl text-left transition-all duration-200 ${activeCategory === category
                                    ? 'bg-gradient-to-r ' + CATEGORY_COLORS[category] + ' text-white shadow-lg'
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                                    }`}
                            >
                                <p className="font-medium">{CATEGORY_LABELS[category]}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Category Items */}
                <div className="space-y-4">
                    {categoryItems.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0">
                                    {getStatusIcon(item.status)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-start justify-between gap-4 mb-2">
                                        <h3 className="text-lg font-medium text-slate-900">{item.question}</h3>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                                            {getStatusLabel(item.status)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-2">{item.description}</p>
                                    {item.notes && (
                                        <div className="mt-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                            <p className="text-sm font-medium text-slate-700 mb-1">Notas:</p>
                                            <p className="text-sm text-slate-600">{item.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
