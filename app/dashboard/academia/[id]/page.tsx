'use client';

import { useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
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

// ═══════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════

interface CourseModule {
    id: string;
    title: string;
    duration: number;
    youtubeId: string;
    completed: boolean;
    description: string;
}

interface Course {
    id: string;
    title: string;
    description: string;
    category: ComplianceCategory;
    thumbnail: string;
    instructor: string;
    instructorOrg: string;
    totalDuration: number;
    modules: CourseModule[];
    totalParticipants: number;
    completedParticipants: number;
    rating: number;
    mandatory: boolean;
    status: 'active' | 'upcoming' | 'completed';
    tags: string[];
    startDate: Date;
    dueDate: Date;
    objectives?: string[];
}

// ═══════════════════════════════════════════════════════
// DEMO COURSES (same dataset as parent, should be moved to shared file)
// ═══════════════════════════════════════════════════════

const DEMO_COURSES: Course[] = [
    {
        id: 'course-001',
        title: 'Ley Karin — Acoso Laboral y Violencia en el Trabajo',
        description: 'Capacitación obligatoria sobre la Ley 21.643 que modifica el Código del Trabajo en materia de prevención, investigación y sanción del acoso laboral, sexual y violencia en el trabajo. Esta capacitación es fundamental para garantizar el cumplimiento normativo y la protección de los derechos de los trabajadores.',
        category: ComplianceCategory.LABORAL,
        thumbnail: '🏛️',
        instructor: 'Dra. María Fernanda Torres',
        instructorOrg: 'Ávila Elgueta Consultores',
        totalDuration: 90,
        totalParticipants: 145,
        completedParticipants: 89,
        rating: 4.8,
        mandatory: true,
        status: 'active',
        tags: ['Ley Karin', 'Obligatorio', 'Laboral'],
        startDate: new Date('2026-01-10'),
        dueDate: new Date('2026-03-15'),
        objectives: [
            'Comprender el alcance y objetivos de la Ley 21.643',
            'Identificar las conductas de acoso laboral, sexual y violencia',
            'Conocer el protocolo de prevención y denuncia',
            'Aplicar las obligaciones del empleador en la práctica',
        ],
        modules: [
            { id: 'mod-001', title: '¿Qué es la Ley Karin?', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Introducción a la Ley 21.643 y sus principales cambios al Código del Trabajo. Revisaremos el contexto histórico y la necesidad de esta regulación.' },
            { id: 'mod-002', title: 'Tipos de Acoso y Violencia', duration: 30, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Identificación de conductas de acoso laboral, sexual y violencia en el trabajo. Análisis de casos reales y cómo reconocer estas situaciones.' },
            { id: 'mod-003', title: 'Protocolo de Denuncia', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Procedimiento paso a paso para realizar una denuncia de acoso o violencia. Canales de denuncia y protección al denunciante.' },
            { id: 'mod-004', title: 'Rol del Empleador', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Obligaciones y responsabilidades del empleador. Sanciones por incumplimiento y buenas prácticas preventivas.' },
        ],
    },
    {
        id: 'course-002',
        title: 'Modelo de Prevención de Delitos — Ley 20.393',
        description: 'Capacitación sobre responsabilidad penal de las personas jurídicas y el modelo de prevención de delitos. Incluye análisis de casos y mejores prácticas para la implementación efectiva del MPD.',
        category: ComplianceCategory.PENAL,
        thumbnail: '⚖️',
        instructor: 'Carlos Ávila Elgueta',
        instructorOrg: 'Ávila Elgueta Consultores',
        totalDuration: 120,
        totalParticipants: 145,
        completedParticipants: 52,
        rating: 4.9,
        mandatory: true,
        status: 'active',
        tags: ['MPD', 'Ley 20.393', 'Obligatorio'],
        startDate: new Date('2026-01-15'),
        dueDate: new Date('2026-04-30'),
        objectives: [
            'Entender la responsabilidad penal de las personas jurídicas',
            'Conocer los delitos base de la Ley 20.393',
            'Implementar un canal de denuncias efectivo',
            'Realizar due diligence a terceros y proveedores',
        ],
        modules: [
            { id: 'mod-005', title: 'Introducción al MPD', duration: 30, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Fundamentos de la responsabilidad penal de las personas jurídicas en Chile.' },
            { id: 'mod-006', title: 'Delitos Base', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Catálogo de delitos cubiertos: lavado de activos, financiamiento del terrorismo, cohecho, receptación, negociación incompatible y más.' },
            { id: 'mod-007', title: 'Canal de Denuncias', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Implementación y gestión del canal de denuncias anónimo según estándares ISO 37002.' },
            { id: 'mod-008', title: 'Due Diligence', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Procesos de debida diligencia para terceros y proveedores. Evaluación de riesgos y monitoreo continuo.' },
            { id: 'mod-009', title: 'Caso Práctico', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Análisis de casos reales de responsabilidad penal empresarial en Chile y Latinoamérica.' },
        ],
    },
    {
        id: 'course-003',
        title: 'Prevención de Riesgos en Faena',
        description: 'Capacitación sobre prevención de riesgos laborales en operaciones mineras.',
        category: ComplianceCategory.SEGURIDAD,
        thumbnail: '🦺',
        instructor: 'Roberto Silva Muñoz',
        instructorOrg: 'Mutualseg',
        totalDuration: 60,
        totalParticipants: 78,
        completedParticipants: 65,
        rating: 4.6,
        mandatory: true,
        status: 'active',
        tags: ['EPP', 'Seguridad', 'Minería'],
        startDate: new Date('2025-12-01'),
        dueDate: new Date('2026-02-28'),
        objectives: [
            'Usar correctamente el EPP',
            'Conocer protocolos de emergencia',
            'Trabajar de forma segura en espacios confinados',
        ],
        modules: [
            { id: 'mod-010', title: 'EPP Nivel Básico', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Uso correcto del equipo de protección personal en faena.' },
            { id: 'mod-011', title: 'Protocolo de Emergencias', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Planes de evacuación y respuesta ante emergencias.' },
            { id: 'mod-012', title: 'Espacios Confinados', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Seguridad en trabajos dentro de espacios confinados.' },
        ],
    },
    {
        id: 'course-004',
        title: 'Gestión Ambiental — ISO 14001',
        description: 'Introducción a los sistemas de gestión ambiental bajo la norma ISO 14001.',
        category: ComplianceCategory.MEDIOAMBIENTAL,
        thumbnail: '🌿',
        instructor: 'Francisca Torres',
        instructorOrg: 'EcoConsult',
        totalDuration: 75,
        totalParticipants: 40,
        completedParticipants: 12,
        rating: 4.5,
        mandatory: false,
        status: 'upcoming',
        tags: ['ISO 14001', 'Ambiental', 'Opcional'],
        startDate: new Date('2026-03-01'),
        dueDate: new Date('2026-05-31'),
        objectives: [
            'Entender la estructura de ISO 14001',
            'Identificar aspectos ambientales significativos',
            'Elaborar reportes ambientales',
        ],
        modules: [
            { id: 'mod-013', title: 'Fundamentos ISO 14001', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Estructura y principios de la norma ISO 14001.' },
            { id: 'mod-014', title: 'Aspectos Ambientales', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Identificación y evaluación de aspectos ambientales significativos.' },
            { id: 'mod-015', title: 'Reportes Ambientales', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Elaboración de informes ambientales según normativa.' },
        ],
    },
    {
        id: 'course-005',
        title: 'Ética Empresarial y Compliance',
        description: 'Curso avanzado sobre ética empresarial, gobierno corporativo y mejores prácticas de compliance para directivos y gerentes.',
        category: ComplianceCategory.PENAL,
        thumbnail: '🎯',
        instructor: 'Dr. Carlos Ávila',
        instructorOrg: 'Ávila Elgueta Consultores',
        totalDuration: 45,
        totalParticipants: 30,
        completedParticipants: 30,
        rating: 5.0,
        mandatory: false,
        status: 'completed',
        tags: ['Ética', 'Gobierno Corporativo', 'Directivos'],
        startDate: new Date('2025-09-01'),
        dueDate: new Date('2025-11-30'),
        objectives: [
            'Comprender la ética empresarial',
            'Conocer el gobierno corporativo',
            'Analizar casos emblemáticos',
        ],
        modules: [
            { id: 'mod-016', title: 'Ética y Compliance', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Relación entre ética empresarial y programas de compliance.' },
            { id: 'mod-017', title: 'Gobierno Corporativo', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Estructura de gobierno corporativo y su rol en compliance.' },
            { id: 'mod-018', title: 'Casos de Estudio', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Análisis de casos emblemáticos de compliance corporativo.' },
        ],
    },
];

// ═══════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════

const categoryColors: Record<string, { bg: string; badge: string; border: string }> = {
    [ComplianceCategory.PENAL]: { bg: 'bg-red-50', badge: 'bg-red-100 text-red-700', border: 'border-red-200' },
    [ComplianceCategory.LABORAL]: { bg: 'bg-blue-50', badge: 'bg-blue-100 text-blue-700', border: 'border-blue-200' },
    [ComplianceCategory.MEDIOAMBIENTAL]: { bg: 'bg-emerald-50', badge: 'bg-emerald-100 text-emerald-700', border: 'border-emerald-200' },
    [ComplianceCategory.SEGURIDAD]: { bg: 'bg-orange-50', badge: 'bg-orange-100 text-orange-700', border: 'border-orange-200' },
};

const categoryLabels: Record<string, string> = {
    [ComplianceCategory.PENAL]: 'Cumplimiento Penal',
    [ComplianceCategory.LABORAL]: 'Cumplimiento Laboral',
    [ComplianceCategory.MEDIOAMBIENTAL]: 'Cumplimiento Ambiental',
    [ComplianceCategory.SEGURIDAD]: 'Seguridad y Salud Ocupacional',
};

// ═══════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════

export default function CourseDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const { selectedTenant } = useTenant();

    const course = useMemo(() => DEMO_COURSES.find(c => c.id === id), [id]);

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
