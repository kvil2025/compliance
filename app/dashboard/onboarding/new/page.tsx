'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { motion } from 'framer-motion';
import {
    Save,
    ArrowLeft,
    CheckCircle2,
    XCircle,
    MinusCircle,
    Clock,
    AlertTriangle
} from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
    ONBOARDING_QUESTIONS,
    CATEGORY_LABELS,
    CATEGORY_COLORS,
    PRIORITY_LABELS,
    PRIORITY_COLORS
} from '@/lib/onboarding-questions';
import { ComplianceCategory, ItemStatus, Priority } from '@/types';
import Link from 'next/link';

interface QuestionResponse {
    questionId: string;
    status: ItemStatus;
    notes: string;
}

export default function NewOnboardingPage() {
    const router = useRouter();
    const { userProfile } = useAuth();
    const [responses, setResponses] = useState<Record<string, QuestionResponse>>({});
    const [saving, setSaving] = useState(false);
    const [activeCategory, setActiveCategory] = useState<ComplianceCategory>(ComplianceCategory.PENAL);

    const handleResponseChange = (questionId: string, status: ItemStatus) => {
        setResponses(prev => ({
            ...prev,
            [questionId]: {
                questionId,
                status,
                notes: prev[questionId]?.notes || '',
            },
        }));
    };

    const handleNotesChange = (questionId: string, notes: string) => {
        setResponses(prev => ({
            ...prev,
            [questionId]: {
                ...prev[questionId],
                questionId,
                status: prev[questionId]?.status || ItemStatus.PENDING,
                notes,
            },
        }));
    };

    const calculateScore = () => {
        const totalQuestions = ONBOARDING_QUESTIONS.length;
        const answeredQuestions = Object.keys(responses).length;
        const compliantQuestions = Object.values(responses).filter(
            r => r.status === ItemStatus.COMPLIANT
        ).length;

        const completionPercentage = (answeredQuestions / totalQuestions) * 100;
        const complianceScore = answeredQuestions > 0
            ? (compliantQuestions / answeredQuestions) * 100
            : 0;

        return {
            totalQuestions,
            answeredQuestions,
            compliantQuestions,
            completionPercentage,
            complianceScore,
        };
    };

    const handleSave = async () => {
        if (!userProfile?.uid) {
            alert('Error: No se pudo identificar tu usuario');
            return;
        }

        setSaving(true);
        try {
            const score = calculateScore();

            const checklistData = {
                tenantId: userProfile.tenantId || userProfile.uid, // Use uid as fallback
                createdBy: userProfile.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                status: score.completionPercentage === 100 ? 'completed' : 'in_progress',
                items: ONBOARDING_QUESTIONS.map(q => ({
                    id: q.id,
                    category: q.category,
                    question: q.question,
                    description: q.description,
                    priority: q.priority,
                    status: responses[q.id]?.status || ItemStatus.PENDING,
                    notes: responses[q.id]?.notes || '',
                })),
                totalItems: score.totalQuestions,
                answeredItems: score.answeredQuestions,
                compliantItems: score.compliantQuestions,
                completionPercentage: score.completionPercentage,
                complianceScore: score.complianceScore,
            };

            const docRef = await addDoc(collection(db, 'onboarding_checklists'), checklistData);

            router.push(`/dashboard/onboarding/${docRef.id}`);
        } catch (error) {
            console.error('Error saving checklist:', error);
            alert('Error al guardar la evaluación. Por favor intenta de nuevo.');
        } finally {
            setSaving(false);
        }
    };

    const score = calculateScore();
    const categoryQuestions = ONBOARDING_QUESTIONS.filter(q => q.category === activeCategory);
    const categories = Object.values(ComplianceCategory);

    return (
        <ProtectedRoute>
            <DashboardLayout>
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
                                <h1 className="text-3xl font-bold text-slate-900">Nueva Evaluación</h1>
                                <p className="text-slate-600">Completa el checklist de cumplimiento</p>
                            </div>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={saving || score.answeredQuestions === 0}
                            className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save className="w-5 h-5" />
                            <span>{saving ? 'Guardando...' : 'Guardar Evaluación'}</span>
                        </button>
                    </div>

                    {/* Progress Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-6"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div>
                                <p className="text-sm text-slate-600 mb-1">Progreso</p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {Math.round(score.completionPercentage)}%
                                </p>
                                <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-600 to-blue-700 transition-all duration-500"
                                        style={{ width: `${score.completionPercentage}%` }}
                                    />
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 mb-1">Respondidas</p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {score.answeredQuestions} / {score.totalQuestions}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 mb-1">Cumplimiento</p>
                                <p className="text-2xl font-bold text-green-600">
                                    {score.compliantQuestions}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 mb-1">Score</p>
                                <p className="text-2xl font-bold text-primary-900">
                                    {Math.round(score.complianceScore)}%
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Category Tabs */}
                    <div className="glass-card p-2">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                            {categories.map(category => {
                                const categoryResponses = ONBOARDING_QUESTIONS
                                    .filter(q => q.category === category)
                                    .filter(q => responses[q.id]);
                                const categoryProgress = (categoryResponses.length / ONBOARDING_QUESTIONS.filter(q => q.category === category).length) * 100;

                                return (
                                    <button
                                        key={category}
                                        onClick={() => setActiveCategory(category)}
                                        className={`p-4 rounded-xl text-left transition-all duration-200 ${activeCategory === category
                                            ? 'bg-gradient-to-r ' + CATEGORY_COLORS[category] + ' text-white shadow-lg'
                                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                                            }`}
                                    >
                                        <p className="font-medium mb-1">{CATEGORY_LABELS[category]}</p>
                                        <p className={`text-sm ${activeCategory === category ? 'text-white/80' : 'text-slate-500'}`}>
                                            {Math.round(categoryProgress)}% completado
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Questions List */}
                    <div className="space-y-4">
                        {categoryQuestions.map((question, index) => {
                            const response = responses[question.id];

                            return (
                                <motion.div
                                    key={question.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="glass-card p-6"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-sm font-medium text-slate-700">
                                            {index + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between gap-4 mb-3">
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-medium text-slate-900 mb-1">
                                                        {question.question}
                                                    </h3>
                                                    <p className="text-sm text-slate-600 mb-2">
                                                        {question.description}
                                                    </p>
                                                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${PRIORITY_COLORS[question.priority]}`}>
                                                        Prioridad {PRIORITY_LABELS[question.priority]}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Status Buttons */}
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                <button
                                                    onClick={() => handleResponseChange(question.id, ItemStatus.COMPLIANT)}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${response?.status === ItemStatus.COMPLIANT
                                                        ? 'bg-green-600 text-white shadow-lg'
                                                        : 'bg-green-50 text-green-700 hover:bg-green-100'
                                                        }`}
                                                >
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    <span>Cumple</span>
                                                </button>
                                                <button
                                                    onClick={() => handleResponseChange(question.id, ItemStatus.PARTIAL)}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${response?.status === ItemStatus.PARTIAL
                                                        ? 'bg-yellow-600 text-white shadow-lg'
                                                        : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                                                        }`}
                                                >
                                                    <MinusCircle className="w-4 h-4" />
                                                    <span>Parcial</span>
                                                </button>
                                                <button
                                                    onClick={() => handleResponseChange(question.id, ItemStatus.NON_COMPLIANT)}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${response?.status === ItemStatus.NON_COMPLIANT
                                                        ? 'bg-red-600 text-white shadow-lg'
                                                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                                                        }`}
                                                >
                                                    <XCircle className="w-4 h-4" />
                                                    <span>No Cumple</span>
                                                </button>
                                                <button
                                                    onClick={() => handleResponseChange(question.id, ItemStatus.PENDING)}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${response?.status === ItemStatus.PENDING || !response
                                                        ? 'bg-slate-600 text-white shadow-lg'
                                                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                                                        }`}
                                                >
                                                    <Clock className="w-4 h-4" />
                                                    <span>Pendiente</span>
                                                </button>
                                            </div>

                                            {/* Notes Textarea */}
                                            {response && response.status !== ItemStatus.PENDING && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                >
                                                    <textarea
                                                        value={response.notes}
                                                        onChange={(e) => handleNotesChange(question.id, e.target.value)}
                                                        placeholder="Agrega notas, observaciones o plan de acción..."
                                                        className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                                                        rows={3}
                                                    />
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Bottom Save Button */}
                    <div className="sticky bottom-4 flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={saving || score.answeredQuestions === 0}
                            className="btn-primary inline-flex items-center gap-2 shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save className="w-5 h-5" />
                            <span>{saving ? 'Guardando...' : 'Guardar Evaluación'}</span>
                        </button>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
