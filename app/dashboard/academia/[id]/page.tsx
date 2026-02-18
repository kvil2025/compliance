'use client';

import { useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import { useAcademia } from '@/contexts/AcademiaContext';
import { Course, CourseModule, CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/academia-data';
import {
    ArrowLeft,
    Play,
    Pause,
    CheckCircle2,
    Circle,
    Clock,
    Users,
    Star,
    Award,
    Calendar,
    BookOpen,
    Youtube,
    ChevronDown,
    ChevronUp,
    Download,
    Share2,
    Lock,
    ExternalLink,
    BarChart3,
    Target,
} from 'lucide-react';
import { ComplianceCategory } from '@/types';

// Types and data are now imported from shared modules

// Aliases for backwards compatibility within this file
const categoryColors = CATEGORY_COLORS;
const categoryLabels = CATEGORY_LABELS;

// ═══════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════

export default function CourseDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const { selectedTenant } = useTenant();
    const { getCourse } = useAcademia();

    const course = useMemo(() => getCourse(id), [id, getCourse]);

    const [activeModuleId, setActiveModuleId] = useState<string | null>(
        course ? (course.modules.find(m => !m.completed)?.id || course.modules[0]?.id) : null
    );
    const [moduleStates, setModuleStates] = useState<Record<string, boolean>>(() => {
        if (!course) return {};
        return Object.fromEntries(course.modules.map(m => [m.id, m.completed]));
    });
    const [showObjectives, setShowObjectives] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    const activeModule = useMemo(() =>
        course?.modules.find(m => m.id === activeModuleId),
        [course, activeModuleId]
    );

    const progress = useMemo(() => {
        if (!course) return 0;
        const completed = Object.values(moduleStates).filter(Boolean).length;
        return Math.round((completed / course.modules.length) * 100);
    }, [course, moduleStates]);

    const handleToggleComplete = useCallback((moduleId: string) => {
        setModuleStates(prev => ({
            ...prev,
            [moduleId]: !prev[moduleId],
        }));
    }, []);

    const handleNextModule = useCallback(() => {
        if (!course || !activeModuleId) return;
        const idx = course.modules.findIndex(m => m.id === activeModuleId);
        if (idx < course.modules.length - 1) {
            setActiveModuleId(course.modules[idx + 1].id);
            setIsPlaying(false);
        }
    }, [course, activeModuleId]);

    const handlePrevModule = useCallback(() => {
        if (!course || !activeModuleId) return;
        const idx = course.modules.findIndex(m => m.id === activeModuleId);
        if (idx > 0) {
            setActiveModuleId(course.modules[idx - 1].id);
            setIsPlaying(false);
        }
    }, [course, activeModuleId]);

    if (!course || !selectedTenant) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <BookOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Curso no encontrado</h3>
                    <p className="text-sm text-slate-500 mb-4">El curso solicitado no existe.</p>
                    <button
                        onClick={() => router.push('/dashboard/academia')}
                        className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
                    >
                        Volver a Academia
                    </button>
                </div>
            </div>
        );
    }

    const colors = categoryColors[course.category];
    const currentModuleIdx = course.modules.findIndex(m => m.id === activeModuleId);

    return (
        <div className="space-y-6">
            {/* Back Navigation */}
            <button
                onClick={() => router.push('/dashboard/academia')}
                className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Volver a Academia
            </button>

            {/* Course Header */}
            <div className={`${colors.bg} rounded-2xl p-6 border ${colors.border}`}>
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                            <span className="text-4xl">{course.thumbnail}</span>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${colors.badge}`}>
                                        {categoryLabels[course.category]}
                                    </span>
                                    {course.mandatory && (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-700">
                                            Obligatorio
                                        </span>
                                    )}
                                </div>
                                <h1 className="text-xl lg:text-2xl font-bold text-slate-900">{course.title}</h1>
                            </div>
                        </div>
                        <p className="text-sm text-slate-600 max-w-3xl">{course.description}</p>

                        {/* Meta info */}
                        <div className="flex flex-wrap items-center gap-4 mt-4">
                            <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                <Clock className="w-4 h-4" />
                                <span>{course.totalDuration} min</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                <BookOpen className="w-4 h-4" />
                                <span>{course.modules.length} módulos</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                <Users className="w-4 h-4" />
                                <span>{course.totalParticipants} participantes</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                <span className="font-medium">{course.rating}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                <Calendar className="w-4 h-4" />
                                <span>Vence: {course.dueDate.toLocaleDateString('es-CL')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Progress Circle */}
                    <div className="flex flex-col items-center lg:items-end gap-2">
                        <div className="relative w-20 h-20">
                            <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
                                <circle cx="40" cy="40" r="34" fill="none" stroke="#e2e8f0" strokeWidth="6" />
                                <circle
                                    cx="40" cy="40" r="34" fill="none"
                                    stroke={progress === 100 ? '#10b981' : progress > 50 ? '#3b82f6' : '#f59e0b'}
                                    strokeWidth="6" strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 34}`}
                                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
                                    style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-lg font-bold text-slate-900">{progress}%</span>
                            </div>
                        </div>
                        <span className="text-xs text-slate-500">
                            {Object.values(moduleStates).filter(Boolean).length}/{course.modules.length} módulos
                        </span>
                    </div>
                </div>

                {/* Objectives Toggle */}
                {course.objectives && (
                    <div className="mt-4">
                        <button
                            onClick={() => setShowObjectives(!showObjectives)}
                            className="flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
                        >
                            <Target className="w-4 h-4" />
                            Objetivos de Aprendizaje
                            {showObjectives ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                        {showObjectives && (
                            <ul className="mt-3 space-y-2 pl-6">
                                {course.objectives.map((obj, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                                        {obj}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </div>

            {/* Main Content: Video + Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Video Player */}
                <div className="lg:col-span-2 space-y-4">
                    {/* YouTube Embed */}
                    <div className="bg-black rounded-2xl overflow-hidden shadow-2xl">
                        <div className="relative w-full aspect-video">
                            {activeModule && course.status !== 'upcoming' ? (
                                <iframe
                                    key={activeModule.id}
                                    className="absolute inset-0 w-full h-full"
                                    src={`https://www.youtube.com/embed/${activeModule.youtubeId}?rel=0&modestbranding=1&autoplay=${isPlaying ? 1 : 0}`}
                                    title={activeModule.title}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                                    <div className="text-center">
                                        <Lock className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                                        <p className="text-white font-medium">Curso no disponible aún</p>
                                        <p className="text-slate-400 text-sm mt-1">
                                            Disponible desde {course.startDate.toLocaleDateString('es-CL')}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Module Info & Controls */}
                    {activeModule && (
                        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs text-slate-400 font-medium">
                                            Módulo {currentModuleIdx + 1} de {course.modules.length}
                                        </span>
                                        <span className="text-xs text-slate-300">•</span>
                                        <span className="text-xs text-slate-400">{activeModule.duration} min</span>
                                    </div>
                                    <h2 className="text-lg font-bold text-slate-900">{activeModule.title}</h2>
                                    <p className="text-sm text-slate-500 mt-1">{activeModule.description}</p>
                                </div>

                                <button
                                    onClick={() => handleToggleComplete(activeModule.id)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${moduleStates[activeModule.id]
                                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                >
                                    {moduleStates[activeModule.id] ? (
                                        <>
                                            <CheckCircle2 className="w-4 h-4" />
                                            Completado
                                        </>
                                    ) : (
                                        <>
                                            <Circle className="w-4 h-4" />
                                            Marcar completado
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Navigation */}
                            <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
                                <button
                                    onClick={handlePrevModule}
                                    disabled={currentModuleIdx === 0}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:text-slate-900
                                             disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    Anterior
                                </button>

                                <div className="flex items-center gap-1">
                                    {course.modules.map((mod, idx) => (
                                        <button
                                            key={mod.id}
                                            onClick={() => { setActiveModuleId(mod.id); setIsPlaying(false); }}
                                            className={`w-2.5 h-2.5 rounded-full transition-all ${mod.id === activeModuleId
                                                ? 'bg-primary-500 scale-125'
                                                : moduleStates[mod.id]
                                                    ? 'bg-emerald-400'
                                                    : 'bg-slate-200'
                                                }`}
                                            title={mod.title}
                                        />
                                    ))}
                                </div>

                                <button
                                    onClick={handleNextModule}
                                    disabled={currentModuleIdx === course.modules.length - 1}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-primary-600 font-medium hover:text-primary-700
                                             disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                >
                                    Siguiente
                                    <ArrowLeft className="w-4 h-4 rotate-180" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Instructor Card */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-900 mb-3">Instructor</h3>
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl flex items-center justify-center
                                          text-lg font-bold text-primary-700">
                                {course.instructor.charAt(0)}
                            </div>
                            <div>
                                <p className="font-bold text-slate-900">{course.instructor}</p>
                                <p className="text-sm text-slate-500">{course.instructorOrg}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar — Module List */}
                <div className="space-y-4">
                    {/* Module List */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100">
                            <h3 className="font-bold text-slate-900">Contenido del Curso</h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {Object.values(moduleStates).filter(Boolean).length}/{course.modules.length} completados
                            </p>
                        </div>

                        <div className="divide-y divide-slate-50">
                            {course.modules.map((mod, idx) => {
                                const isActive = mod.id === activeModuleId;
                                const isCompleted = moduleStates[mod.id];

                                return (
                                    <button
                                        key={mod.id}
                                        onClick={() => { setActiveModuleId(mod.id); setIsPlaying(false); }}
                                        className={`w-full flex items-start gap-3 p-4 text-left transition-all hover:bg-slate-50 ${isActive ? 'bg-primary-50/60 border-l-2 border-l-primary-500' : ''
                                            }`}
                                    >
                                        {/* Status indicator */}
                                        <div className="mt-0.5 flex-shrink-0">
                                            {isCompleted ? (
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                            ) : isActive ? (
                                                <div className="w-5 h-5 rounded-full border-2 border-primary-500 flex items-center justify-center">
                                                    <Play className="w-2.5 h-2.5 text-primary-500 ml-0.5" />
                                                </div>
                                            ) : (
                                                <Circle className="w-5 h-5 text-slate-300" />
                                            )}
                                        </div>

                                        {/* Module info */}
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-medium leading-snug ${isActive ? 'text-primary-700' : 'text-slate-700'}`}>
                                                {idx + 1}. {mod.title}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="flex items-center gap-1 text-xs text-slate-400">
                                                    <Clock className="w-3 h-3" />
                                                    {mod.duration} min
                                                </span>
                                                <span className="flex items-center gap-1 text-xs text-slate-400">
                                                    <Youtube className="w-3 h-3" />
                                                    Video
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Certificate Card (only if progress = 100%) */}
                    {progress === 100 && (
                        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl border border-amber-200 p-5">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-amber-200 rounded-xl flex items-center justify-center">
                                    <Award className="w-5 h-5 text-amber-700" />
                                </div>
                                <div>
                                    <p className="font-bold text-amber-900">¡Curso Completado!</p>
                                    <p className="text-xs text-amber-700">Descarga tu certificado</p>
                                </div>
                            </div>
                            <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-600 text-white rounded-xl
                                             text-sm font-medium hover:bg-amber-700 transition-colors">
                                <Download className="w-4 h-4" />
                                Descargar Certificado
                            </button>
                        </div>
                    )}

                    {/* Course Tags */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-900 mb-3">Etiquetas</h3>
                        <div className="flex flex-wrap gap-2">
                            {course.tags.map((tag) => (
                                <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Stats Card */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-900 mb-3">Estadísticas</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500">Participantes</span>
                                <span className="text-sm font-bold text-slate-900">{course.totalParticipants}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500">Completaron</span>
                                <span className="text-sm font-bold text-emerald-600">{course.completedParticipants}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500">Tasa de completación</span>
                                <span className="text-sm font-bold text-slate-900">
                                    {Math.round((course.completedParticipants / course.totalParticipants) * 100)}%
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500">Calificación</span>
                                <div className="flex items-center gap-1">
                                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                    <span className="text-sm font-bold text-slate-900">{course.rating}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
