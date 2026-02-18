'use client';

import { useState, useMemo } from 'react';
import { useTenant } from '@/contexts/TenantContext';
import Link from 'next/link';
import {
    GraduationCap,
    Plus,
    Calendar,
    Users,
    Award,
    TrendingUp,
    Clock,
    Search,
    Play,
    BookOpen,
    CheckCircle2,
    ChevronRight,
    Youtube,
    BarChart3,
    Star,
    Lock,
    Eye,
    Filter,
} from 'lucide-react';
import { ComplianceCategory } from '@/types';

// ═══════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════

interface CourseModule {
    id: string;
    title: string;
    duration: number; // minutes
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
    totalDuration: number; // minutes
    modules: CourseModule[];
    totalParticipants: number;
    completedParticipants: number;
    rating: number;
    mandatory: boolean;
    status: 'active' | 'upcoming' | 'completed';
    tags: string[];
    startDate: Date;
    dueDate: Date;
}

// ═══════════════════════════════════════════════════════
// DEMO COURSES
// ═══════════════════════════════════════════════════════

const DEMO_COURSES: Course[] = [
    {
        id: 'course-001',
        title: 'Ley Karin — Acoso Laboral y Violencia en el Trabajo',
        description: 'Capacitación obligatoria sobre la Ley 21.643 que modifica el Código del Trabajo en materia de prevención, investigación y sanción del acoso laboral, sexual y violencia en el trabajo.',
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
        modules: [
            { id: 'mod-001', title: '¿Qué es la Ley Karin?', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Introducción a la Ley 21.643 y sus principales cambios al Código del Trabajo.' },
            { id: 'mod-002', title: 'Tipos de Acoso y Violencia', duration: 30, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Identificación de conductas de acoso laboral, sexual y violencia en el trabajo.' },
            { id: 'mod-003', title: 'Protocolo de Denuncia', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Procedimiento paso a paso para realizar una denuncia de acoso o violencia.' },
            { id: 'mod-004', title: 'Rol del Empleador', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Obligaciones y responsabilidades del empleador ante situaciones de acoso.' },
        ],
    },
    {
        id: 'course-002',
        title: 'Modelo de Prevención de Delitos — Ley 20.393',
        description: 'Capacitación sobre responsabilidad penal de las personas jurídicas y el modelo de prevención de delitos. Incluye análisis de casos y mejores prácticas.',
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
        modules: [
            { id: 'mod-005', title: 'Introducción al MPD', duration: 30, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Fundamentos de la responsabilidad penal de las personas jurídicas en Chile.' },
            { id: 'mod-006', title: 'Delitos Base', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Catálogo de delitos cubiertos por la Ley 20.393 y sus implicaciones.' },
            { id: 'mod-007', title: 'Canal de Denuncias', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Implementación y gestión del canal de denuncias anónimo.' },
            { id: 'mod-008', title: 'Due Diligence', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Procesos de debida diligencia para terceros y proveedores.' },
            { id: 'mod-009', title: 'Caso Práctico', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Análisis de casos reales de responsabilidad penal empresarial.' },
        ],
    },
    {
        id: 'course-003',
        title: 'Prevención de Riesgos en Faena',
        description: 'Capacitación sobre prevención de riesgos laborales en operaciones mineras. Incluye uso de EPP, protocolos de emergencia y seguridad en espacios confinados.',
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
        modules: [
            { id: 'mod-010', title: 'EPP Nivel Básico', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Uso correcto del equipo de protección personal en faena.' },
            { id: 'mod-011', title: 'Protocolo de Emergencias', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Planes de evacuación y respuesta ante emergencias.' },
            { id: 'mod-012', title: 'Espacios Confinados', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Seguridad en trabajos dentro de espacios confinados.' },
        ],
    },
    {
        id: 'course-004',
        title: 'Gestión Ambiental — ISO 14001',
        description: 'Introducción a los sistemas de gestión ambiental bajo la norma ISO 14001. Aplicable a operaciones industriales y mineras.',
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

const categoryColors: Record<string, { bg: string; text: string; badge: string }> = {
    [ComplianceCategory.PENAL]: { bg: 'bg-red-50', text: 'text-red-700', badge: 'bg-red-100 text-red-700' },
    [ComplianceCategory.LABORAL]: { bg: 'bg-blue-50', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-700' },
    [ComplianceCategory.MEDIOAMBIENTAL]: { bg: 'bg-emerald-50', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-700' },
    [ComplianceCategory.SEGURIDAD]: { bg: 'bg-orange-50', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-700' },
};

const categoryLabels: Record<string, string> = {
    [ComplianceCategory.PENAL]: 'Penal',
    [ComplianceCategory.LABORAL]: 'Laboral',
    [ComplianceCategory.MEDIOAMBIENTAL]: 'Ambiental',
    [ComplianceCategory.SEGURIDAD]: 'Seguridad',
};

const statusConfig: Record<string, { label: string; color: string }> = {
    active: { label: 'En Curso', color: 'bg-emerald-100 text-emerald-700' },
    upcoming: { label: 'Próximamente', color: 'bg-blue-100 text-blue-700' },
    completed: { label: 'Completado', color: 'bg-slate-100 text-slate-600' },
};

// ═══════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════

export default function AcademiaPage() {
    const { selectedTenant } = useTenant();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<string>('all');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const filteredCourses = useMemo(() => {
        return DEMO_COURSES.filter(course => {
            const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                course.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesCategory = filterCategory === 'all' || course.category === filterCategory;
            const matchesStatus = filterStatus === 'all' || course.status === filterStatus;
            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [searchTerm, filterCategory, filterStatus]);

    const stats = useMemo(() => {
        const totalModules = DEMO_COURSES.reduce((sum, c) => sum + c.modules.length, 0);
        const completedModules = DEMO_COURSES.reduce((sum, c) => sum + c.modules.filter(m => m.completed).length, 0);
        const totalHours = DEMO_COURSES.reduce((sum, c) => sum + c.totalDuration, 0);
        const avgRating = DEMO_COURSES.reduce((sum, c) => sum + c.rating, 0) / DEMO_COURSES.length;
        const mandatoryCourses = DEMO_COURSES.filter(c => c.mandatory);
        const mandatoryCompleted = mandatoryCourses.filter(c => c.status === 'completed').length;
        return {
            totalCourses: DEMO_COURSES.length,
            activeCourses: DEMO_COURSES.filter(c => c.status === 'active').length,
            completedModules,
            totalModules,
            totalHours: Math.round(totalHours / 60),
            avgRating: avgRating.toFixed(1),
            mandatoryCompliance: mandatoryCourses.length > 0
                ? Math.round((mandatoryCompleted / mandatoryCourses.length) * 100)
                : 0,
            certificates: DEMO_COURSES.filter(c => c.status === 'completed').length,
        };
    }, []);

    if (!selectedTenant) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Academia de Compliance</h1>
                    <p className="text-slate-500 mt-1">
                        Capacitaciones y cursos para {selectedTenant.name}
                    </p>
                </div>
                <Link
                    href="/dashboard/academia/new"
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl font-medium text-sm
                             hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/20"
                >
                    <Plus className="w-4 h-4" />
                    Nuevo Curso
                </Link>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Cursos Activos', value: stats.activeCourses, total: stats.totalCourses, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Módulos Completados', value: stats.completedModules, total: stats.totalModules, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Horas de Contenido', value: `${stats.totalHours}h`, total: null, icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'Certificados Emitidos', value: stats.certificates, total: null, icon: Award, color: 'text-amber-600', bg: 'bg-amber-50' },
                ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                                <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center`}>
                                    <Icon className={`w-5 h-5 ${stat.color}`} />
                                </div>
                                {stat.total !== null && (
                                    <span className="text-xs text-slate-400">de {stat.total}</span>
                                )}
                            </div>
                            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                        </div>
                    );
                })}
            </div>

            {/* YouTube Channel Banner */}
            <div className="bg-gradient-to-r from-red-600 via-red-500 to-red-600 rounded-2xl p-5 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        <Youtube className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <p className="text-white font-bold text-lg">Canal YouTube — Ávila Elgueta</p>
                        <p className="text-red-100 text-sm">Videos de capacitación conectados directamente con la plataforma</p>
                    </div>
                </div>
                <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-xl text-sm font-medium
                             hover:bg-white/30 transition-colors"
                >
                    <Eye className="w-4 h-4" />
                    Ver Canal
                </a>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Buscar cursos, temas o tags..."
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                                 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                    />
                </div>
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                             focus:ring-2 focus:ring-primary-500 outline-none"
                >
                    <option value="all">Todas las categorías</option>
                    <option value={ComplianceCategory.PENAL}>Penal</option>
                    <option value={ComplianceCategory.LABORAL}>Laboral</option>
                    <option value={ComplianceCategory.MEDIOAMBIENTAL}>Ambiental</option>
                    <option value={ComplianceCategory.SEGURIDAD}>Seguridad</option>
                </select>
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                             focus:ring-2 focus:ring-primary-500 outline-none"
                >
                    <option value="all">Todos los estados</option>
                    <option value="active">En Curso</option>
                    <option value="upcoming">Próximamente</option>
                    <option value="completed">Completados</option>
                </select>
            </div>

            {/* Courses Grid */}
            {filteredCourses.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/60 p-12 text-center shadow-sm">
                    <GraduationCap className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-900 mb-2">No se encontraron cursos</h3>
                    <p className="text-sm text-slate-500">Intenta con otros filtros o crea un nuevo curso.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredCourses.map((course) => {
                        const completedModules = course.modules.filter(m => m.completed).length;
                        const totalModules = course.modules.length;
                        const progress = Math.round((completedModules / totalModules) * 100);
                        const colors = categoryColors[course.category];
                        const stConfig = statusConfig[course.status];

                        return (
                            <Link key={course.id} href={`/dashboard/academia/${course.id}`}>
                                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden
                                              hover:shadow-lg hover:border-slate-300 hover:scale-[1.01] transition-all cursor-pointer group">
                                    {/* Card Header — Thumbnail area */}
                                    <div className={`${colors.bg} px-6 py-5 relative`}>
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                <span className="text-3xl">{course.thumbnail}</span>
                                                <div>
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${colors.badge}`}>
                                                        {categoryLabels[course.category]}
                                                    </span>
                                                    {course.mandatory && (
                                                        <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-700">
                                                            Obligatorio
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${stConfig.color}`}>
                                                {stConfig.label}
                                            </span>
                                        </div>

                                        {/* Play overlay */}
                                        {course.status === 'active' && (
                                            <div className="absolute right-4 bottom-3 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center
                                                          shadow-lg opacity-0 group-hover:opacity-100 transition-all group-hover:scale-110">
                                                <Play className="w-5 h-5 text-slate-700 ml-0.5" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-5">
                                        <h3 className="text-sm font-bold text-slate-900 mb-1.5 line-clamp-2 leading-snug">
                                            {course.title}
                                        </h3>
                                        <p className="text-xs text-slate-500 line-clamp-2 mb-4">{course.description}</p>

                                        {/* Meta */}
                                        <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
                                            <span className="flex items-center gap-1">
                                                <BookOpen className="w-3 h-3" />
                                                {totalModules} módulos
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {course.totalDuration} min
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                                {course.rating}
                                            </span>
                                        </div>

                                        {/* Progress */}
                                        <div className="mb-3">
                                            <div className="flex items-center justify-between text-xs mb-1.5">
                                                <span className="text-slate-500">Progreso</span>
                                                <span className="font-bold text-slate-900">{progress}%</span>
                                            </div>
                                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full transition-all duration-500 ${progress === 100 ? 'bg-emerald-500' : progress > 50 ? 'bg-blue-500' : progress > 0 ? 'bg-amber-500' : 'bg-slate-200'
                                                    }`} style={{ width: `${progress}%` }} />
                                            </div>
                                        </div>

                                        {/* Footer */}
                                        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center text-[10px] font-bold text-primary-700">
                                                    {course.instructor.charAt(0)}
                                                </div>
                                                <span className="text-xs text-slate-500 truncate max-w-[120px]">{course.instructor}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-xs text-slate-400">
                                                <Users className="w-3 h-3" />
                                                {course.completedParticipants}/{course.totalParticipants}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
