'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import { useAcademia, CourseFormData, ModuleFormData } from '@/contexts/AcademiaContext';
import { Course, CourseModule, CATEGORY_LABELS, CATEGORY_COLORS, THUMBNAIL_OPTIONS, extractYouTubeId } from '@/lib/academia-data';
import { ComplianceCategory } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft,
    Plus,
    Pencil,
    Trash2,
    Play,
    GripVertical,
    ChevronDown,
    ChevronUp,
    Save,
    X,
    Youtube,
    Clock,
    BookOpen,
    Users,
    Star,
    AlertTriangle,
    RefreshCw,
    Search,
    Eye,
    ExternalLink,
    CheckCircle2,
    Tag,
} from 'lucide-react';
import Link from 'next/link';

// ═══════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════

function youtubeThumb(youtubeId: string): string {
    if (!youtubeId || youtubeId === 'dQw4w9WgXcQ') return '';
    return `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`;
}

const EMPTY_COURSE_FORM: CourseFormData = {
    title: '',
    description: '',
    category: ComplianceCategory.PENAL,
    thumbnail: '📚',
    instructor: '',
    instructorOrg: '',
    mandatory: false,
    status: 'active',
    tags: [],
    startDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
    objectives: [''],
    totalParticipants: 0,
    rating: 0,
};

const EMPTY_MODULE_FORM: ModuleFormData = {
    title: '',
    description: '',
    duration: 15,
    youtubeUrl: '',
};

// ═══════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════

export default function AcademiaAdminPage() {
    const router = useRouter();
    const { selectedTenant: tenant } = useTenant();
    const { courses, addCourse, updateCourse, deleteCourse, addModule, updateModule, deleteModule, reorderModules, resetToDefaults } = useAcademia();

    // View state
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);

    // Course form state
    const [showCourseForm, setShowCourseForm] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [courseForm, setCourseForm] = useState<CourseFormData>(EMPTY_COURSE_FORM);
    const [tagInput, setTagInput] = useState('');

    // Module form state
    const [showModuleForm, setShowModuleForm] = useState<string | null>(null); // courseId
    const [editingModule, setEditingModule] = useState<CourseModule | null>(null);
    const [moduleForm, setModuleForm] = useState<ModuleFormData>(EMPTY_MODULE_FORM);

    // Confirmation dialog
    const [confirmDelete, setConfirmDelete] = useState<{ type: 'course' | 'module'; courseId: string; moduleId?: string; name: string } | null>(null);

    // Filter
    const filteredCourses = useMemo(() => {
        if (!searchTerm.trim()) return courses;
        const term = searchTerm.toLowerCase();
        return courses.filter(c =>
            c.title.toLowerCase().includes(term) ||
            c.instructor.toLowerCase().includes(term) ||
            c.tags.some(t => t.toLowerCase().includes(term))
        );
    }, [courses, searchTerm]);

    // ── Course CRUD handlers ──

    const openNewCourse = () => {
        setEditingCourse(null);
        setCourseForm(EMPTY_COURSE_FORM);
        setShowCourseForm(true);
    };

    const openEditCourse = (course: Course) => {
        setEditingCourse(course);
        setCourseForm({
            title: course.title,
            description: course.description,
            category: course.category,
            thumbnail: course.thumbnail,
            instructor: course.instructor,
            instructorOrg: course.instructorOrg,
            mandatory: course.mandatory,
            status: course.status,
            tags: course.tags,
            startDate: course.startDate instanceof Date ? course.startDate.toISOString().split('T')[0] : String(course.startDate).split('T')[0],
            dueDate: course.dueDate instanceof Date ? course.dueDate.toISOString().split('T')[0] : String(course.dueDate).split('T')[0],
            objectives: course.objectives && course.objectives.length > 0 ? [...course.objectives] : [''],
            totalParticipants: course.totalParticipants,
            rating: course.rating,
        });
        setShowCourseForm(true);
    };

    const saveCourse = () => {
        if (!courseForm.title.trim()) return;
        if (editingCourse) {
            updateCourse(editingCourse.id, courseForm);
        } else {
            addCourse(courseForm);
        }
        setShowCourseForm(false);
        setEditingCourse(null);
    };

    const handleDeleteCourse = (courseId: string) => {
        deleteCourse(courseId);
        setConfirmDelete(null);
        if (expandedCourseId === courseId) setExpandedCourseId(null);
    };

    // ── Module CRUD handlers ──

    const openNewModule = (courseId: string) => {
        setEditingModule(null);
        setModuleForm(EMPTY_MODULE_FORM);
        setShowModuleForm(courseId);
    };

    const openEditModule = (courseId: string, mod: CourseModule) => {
        setEditingModule(mod);
        setModuleForm({
            title: mod.title,
            description: mod.description,
            duration: mod.duration,
            youtubeUrl: mod.youtubeId,
        });
        setShowModuleForm(courseId);
    };

    const saveModule = () => {
        if (!showModuleForm || !moduleForm.title.trim()) return;
        if (editingModule) {
            updateModule(showModuleForm, editingModule.id, moduleForm);
        } else {
            addModule(showModuleForm, moduleForm);
        }
        setShowModuleForm(null);
        setEditingModule(null);
    };

    const handleDeleteModule = (courseId: string, moduleId: string) => {
        deleteModule(courseId, moduleId);
        setConfirmDelete(null);
    };

    const handleMoveModule = (courseId: string, fromIndex: number, direction: 'up' | 'down') => {
        const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
        reorderModules(courseId, fromIndex, toIndex);
    };

    // ── Tag helpers ──
    const addTag = () => {
        const tag = tagInput.trim();
        if (tag && !courseForm.tags.includes(tag)) {
            setCourseForm(prev => ({ ...prev, tags: [...prev.tags, tag] }));
            setTagInput('');
        }
    };

    const removeTag = (tag: string) => {
        setCourseForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
    };

    // ── Objectives helpers ──
    const addObjective = () => {
        setCourseForm(prev => ({ ...prev, objectives: [...prev.objectives, ''] }));
    };

    const updateObjective = (index: number, value: string) => {
        setCourseForm(prev => {
            const objs = [...prev.objectives];
            objs[index] = value;
            return { ...prev, objectives: objs };
        });
    };

    const removeObjective = (index: number) => {
        setCourseForm(prev => ({ ...prev, objectives: prev.objectives.filter((_, i) => i !== index) }));
    };

    // ═══════════════════════════════════════════════════════
    // RENDER
    // ═══════════════════════════════════════════════════════

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        href="/dashboard/academia"
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-6 h-6 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Gestión de Cursos</h1>
                        <p className="text-slate-600">
                            Administra los cursos y módulos de capacitación
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={resetToDefaults}
                        className="flex items-center gap-2 px-4 py-2.5 text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all text-sm font-medium"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Restaurar Defaults
                    </button>
                    <button
                        onClick={openNewCourse}
                        className="btn-primary inline-flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Nuevo Curso
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Cursos Totales', value: courses.length, icon: BookOpen, color: 'text-blue-600 bg-blue-100' },
                    { label: 'Módulos Totales', value: courses.reduce((acc, c) => acc + c.modules.length, 0), icon: Play, color: 'text-purple-600 bg-purple-100' },
                    { label: 'Duración Total', value: `${Math.round(courses.reduce((acc, c) => acc + c.totalDuration, 0) / 60)}h`, icon: Clock, color: 'text-amber-600 bg-amber-100' },
                    { label: 'Con Video Real', value: courses.reduce((acc, c) => acc + c.modules.filter(m => m.youtubeId && m.youtubeId !== 'dQw4w9WgXcQ').length, 0), icon: Youtube, color: 'text-red-600 bg-red-100' },
                ].map((stat, i) => (
                    <div key={i} className="glass-card p-5">
                        <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
                            <stat.icon className="w-5 h-5" />
                        </div>
                        <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                        <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Search */}
            <div className="glass-card p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Buscar cursos por título, instructor o etiqueta..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                    />
                </div>
            </div>

            {/* Course List */}
            <div className="space-y-4">
                {filteredCourses.map((course, courseIdx) => {
                    const isExpanded = expandedCourseId === course.id;
                    const colors = CATEGORY_COLORS[course.category];
                    const hasRealVideos = course.modules.some(m => m.youtubeId && m.youtubeId !== 'dQw4w9WgXcQ');

                    return (
                        <motion.div
                            key={course.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: courseIdx * 0.05 }}
                            className="glass-card overflow-hidden"
                        >
                            {/* Course Header */}
                            <div className="p-6">
                                <div className="flex items-start gap-4">
                                    <div className="text-3xl flex-shrink-0">{course.thumbnail}</div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${colors.badge}`}>
                                                {CATEGORY_LABELS[course.category]}
                                            </span>
                                            {course.mandatory && (
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-700">
                                                    Obligatorio
                                                </span>
                                            )}
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${course.status === 'active' ? 'bg-green-100 text-green-700' :
                                                    course.status === 'upcoming' ? 'bg-yellow-100 text-yellow-700' :
                                                        'bg-slate-100 text-slate-600'
                                                }`}>
                                                {course.status === 'active' ? 'Activo' : course.status === 'upcoming' ? 'Próximo' : 'Completado'}
                                            </span>
                                            {hasRealVideos && (
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700">
                                                    ✓ Videos Reales
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-1">{course.title}</h3>
                                        <p className="text-sm text-slate-500 line-clamp-2">{course.description}</p>
                                        <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-500">
                                            <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {course.modules.length} módulos</span>
                                            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {course.totalDuration} min</span>
                                            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {course.totalParticipants}</span>
                                            <span>{course.instructor}</span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <Link
                                            href={`/dashboard/academia/${course.id}`}
                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                            title="Vista previa"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </Link>
                                        <button
                                            onClick={() => openEditCourse(course)}
                                            className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                                            title="Editar curso"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => setConfirmDelete({ type: 'course', courseId: course.id, name: course.title })}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                            title="Eliminar curso"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                                            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                                            title={isExpanded ? 'Contraer' : 'Expandir módulos'}
                                        >
                                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Expanded: Module List */}
                            <AnimatePresence>
                                {isExpanded && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="border-t border-slate-100 bg-slate-50/50">
                                            <div className="p-6">
                                                <div className="flex items-center justify-between mb-4">
                                                    <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                                                        Módulos ({course.modules.length})
                                                    </h4>
                                                    <button
                                                        onClick={() => openNewModule(course.id)}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700 transition-colors"
                                                    >
                                                        <Plus className="w-3.5 h-3.5" />
                                                        Agregar Módulo
                                                    </button>
                                                </div>

                                                {course.modules.length === 0 ? (
                                                    <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
                                                        <Youtube className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                                                        <p className="text-sm text-slate-500 mb-3">No hay módulos aún</p>
                                                        <button
                                                            onClick={() => openNewModule(course.id)}
                                                            className="text-primary-600 text-sm font-medium hover:text-primary-700"
                                                        >
                                                            + Agregar primer módulo
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-3">
                                                        {course.modules.map((mod, modIdx) => {
                                                            const hasRealVideo = mod.youtubeId && mod.youtubeId !== 'dQw4w9WgXcQ';
                                                            const thumbUrl = youtubeThumb(mod.youtubeId);

                                                            return (
                                                                <div
                                                                    key={mod.id}
                                                                    className="flex items-center gap-3 bg-white p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all group"
                                                                >
                                                                    {/* Reorder */}
                                                                    <div className="flex flex-col gap-0.5 flex-shrink-0">
                                                                        <button
                                                                            onClick={() => handleMoveModule(course.id, modIdx, 'up')}
                                                                            disabled={modIdx === 0}
                                                                            className="p-0.5 text-slate-300 hover:text-slate-600 disabled:opacity-20 disabled:cursor-not-allowed"
                                                                        >
                                                                            <ChevronUp className="w-3.5 h-3.5" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleMoveModule(course.id, modIdx, 'down')}
                                                                            disabled={modIdx === course.modules.length - 1}
                                                                            className="p-0.5 text-slate-300 hover:text-slate-600 disabled:opacity-20 disabled:cursor-not-allowed"
                                                                        >
                                                                            <ChevronDown className="w-3.5 h-3.5" />
                                                                        </button>
                                                                    </div>

                                                                    {/* Thumbnail / Number */}
                                                                    <div className="flex-shrink-0">
                                                                        {hasRealVideo && thumbUrl ? (
                                                                            <div className="w-24 h-14 rounded-lg overflow-hidden bg-slate-100 relative">
                                                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                                                <img src={thumbUrl} alt={mod.title} className="w-full h-full object-cover" />
                                                                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                                                                    <Play className="w-5 h-5 text-white" />
                                                                                </div>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="w-24 h-14 rounded-lg bg-slate-100 flex items-center justify-center">
                                                                                <div className="text-center">
                                                                                    <span className="text-lg font-bold text-slate-300">{modIdx + 1}</span>
                                                                                    <p className="text-[9px] text-slate-400">Sin video</p>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    {/* Module Info */}
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2 mb-0.5">
                                                                            <h5 className="text-sm font-medium text-slate-900 truncate">
                                                                                {modIdx + 1}. {mod.title}
                                                                            </h5>
                                                                            {hasRealVideo && (
                                                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                                                                            )}
                                                                        </div>
                                                                        <p className="text-xs text-slate-500 truncate">{mod.description}</p>
                                                                        <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                                                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {mod.duration} min</span>
                                                                            {hasRealVideo && (
                                                                                <a
                                                                                    href={`https://youtube.com/watch?v=${mod.youtubeId}`}
                                                                                    target="_blank"
                                                                                    rel="noopener noreferrer"
                                                                                    className="flex items-center gap-1 text-red-500 hover:text-red-600"
                                                                                >
                                                                                    <Youtube className="w-3 h-3" /> YouTube
                                                                                    <ExternalLink className="w-2.5 h-2.5" />
                                                                                </a>
                                                                            )}
                                                                        </div>
                                                                    </div>

                                                                    {/* Module Actions */}
                                                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                                                        <button
                                                                            onClick={() => openEditModule(course.id, mod)}
                                                                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                                                                        >
                                                                            <Pencil className="w-3.5 h-3.5" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setConfirmDelete({ type: 'module', courseId: course.id, moduleId: mod.id, name: mod.title })}
                                                                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                                        >
                                                                            <Trash2 className="w-3.5 h-3.5" />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    );
                })}

                {filteredCourses.length === 0 && (
                    <div className="glass-card p-12 text-center">
                        <BookOpen className="w-16 h-16 text-slate-200 mx-auto mb-3" />
                        <h3 className="text-lg font-bold text-slate-900 mb-2">
                            {searchTerm ? 'No se encontraron cursos' : 'No hay cursos'}
                        </h3>
                        <p className="text-sm text-slate-500 mb-4">
                            {searchTerm ? 'Prueba con un término de búsqueda diferente' : 'Crea tu primer curso para empezar'}
                        </p>
                        {!searchTerm && (
                            <button onClick={openNewCourse} className="btn-primary inline-flex items-center gap-2">
                                <Plus className="w-5 h-5" />
                                Crear Curso
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* ═══════════════════════════════════════════════════════ */}
            {/* COURSE MODAL */}
            {/* ═══════════════════════════════════════════════════════ */}
            <AnimatePresence>
                {showCourseForm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center overflow-y-auto py-8"
                        onClick={(e) => { if (e.target === e.currentTarget) setShowCourseForm(false); }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4"
                        >
                            <div className="flex items-center justify-between p-6 border-b border-slate-100">
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingCourse ? 'Editar Curso' : 'Nuevo Curso'}
                                </h2>
                                <button
                                    onClick={() => setShowCourseForm(false)}
                                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Título del Curso *</label>
                                    <input
                                        type="text"
                                        value={courseForm.title}
                                        onChange={(e) => setCourseForm(prev => ({ ...prev, title: e.target.value }))}
                                        placeholder="Ej: Ley Karin — Acoso Laboral"
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                    />
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
                                    <textarea
                                        value={courseForm.description}
                                        onChange={(e) => setCourseForm(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="Describe el curso..."
                                        rows={3}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm resize-none"
                                    />
                                </div>

                                {/* Category + Status + Mandatory */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Categoría</label>
                                        <select
                                            value={courseForm.category}
                                            onChange={(e) => setCourseForm(prev => ({ ...prev, category: e.target.value as ComplianceCategory }))}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                        >
                                            {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                                                <option key={val} value={val}>{label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado</label>
                                        <select
                                            value={courseForm.status}
                                            onChange={(e) => setCourseForm(prev => ({ ...prev, status: e.target.value as 'active' | 'upcoming' | 'completed' }))}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                        >
                                            <option value="active">Activo</option>
                                            <option value="upcoming">Próximo</option>
                                            <option value="completed">Completado</option>
                                        </select>
                                    </div>
                                    <div className="flex items-end">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={courseForm.mandatory}
                                                onChange={(e) => setCourseForm(prev => ({ ...prev, mandatory: e.target.checked }))}
                                                className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                                            />
                                            <span className="text-sm font-medium text-slate-700">Obligatorio</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Icon */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Ícono</label>
                                    <div className="flex flex-wrap gap-2">
                                        {THUMBNAIL_OPTIONS.map(emoji => (
                                            <button
                                                key={emoji}
                                                onClick={() => setCourseForm(prev => ({ ...prev, thumbnail: emoji }))}
                                                className={`w-10 h-10 text-xl rounded-lg flex items-center justify-center transition-all ${courseForm.thumbnail === emoji
                                                        ? 'bg-primary-100 border-2 border-primary-500 scale-110'
                                                        : 'bg-slate-50 border border-slate-200 hover:border-slate-300'
                                                    }`}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Instructor */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Instructor</label>
                                        <input
                                            type="text"
                                            value={courseForm.instructor}
                                            onChange={(e) => setCourseForm(prev => ({ ...prev, instructor: e.target.value }))}
                                            placeholder="Nombre del instructor"
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Organización</label>
                                        <input
                                            type="text"
                                            value={courseForm.instructorOrg}
                                            onChange={(e) => setCourseForm(prev => ({ ...prev, instructorOrg: e.target.value }))}
                                            placeholder="Eje: Ávila Elgueta Consultores"
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Dates */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha Inicio</label>
                                        <input
                                            type="date"
                                            value={courseForm.startDate}
                                            onChange={(e) => setCourseForm(prev => ({ ...prev, startDate: e.target.value }))}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha Vencimiento</label>
                                        <input
                                            type="date"
                                            value={courseForm.dueDate}
                                            onChange={(e) => setCourseForm(prev => ({ ...prev, dueDate: e.target.value }))}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Participantes</label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={courseForm.totalParticipants}
                                            onChange={(e) => setCourseForm(prev => ({ ...prev, totalParticipants: parseInt(e.target.value) || 0 }))}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Rating (0–5)</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={5}
                                            step={0.1}
                                            value={courseForm.rating}
                                            onChange={(e) => setCourseForm(prev => ({ ...prev, rating: parseFloat(e.target.value) || 0 }))}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Tags */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Etiquetas</label>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {courseForm.tags.map(tag => (
                                            <span key={tag} className="flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium">
                                                {tag}
                                                <button onClick={() => removeTag(tag)} className="ml-1 text-primary-400 hover:text-primary-700">
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={tagInput}
                                            onChange={(e) => setTagInput(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                                            placeholder="Agregar etiqueta..."
                                            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        />
                                        <button onClick={addTag} className="px-3 py-2 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 text-sm font-medium">
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Objectives */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Objetivos de Aprendizaje</label>
                                    <div className="space-y-2">
                                        {courseForm.objectives.map((obj, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={obj}
                                                    onChange={(e) => updateObjective(idx, e.target.value)}
                                                    placeholder={`Objetivo ${idx + 1}...`}
                                                    className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                                />
                                                {courseForm.objectives.length > 1 && (
                                                    <button onClick={() => removeObjective(idx)} className="p-2 text-slate-400 hover:text-red-500">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <button
                                        onClick={addObjective}
                                        className="flex items-center gap-1 mt-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        Agregar objetivo
                                    </button>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-100">
                                <button
                                    onClick={() => setShowCourseForm(false)}
                                    className="px-5 py-2.5 text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 text-sm font-medium transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={saveCourse}
                                    disabled={!courseForm.title.trim()}
                                    className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Save className="w-4 h-4" />
                                    {editingCourse ? 'Guardar Cambios' : 'Crear Curso'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══════════════════════════════════════════════════════ */}
            {/* MODULE MODAL */}
            {/* ═══════════════════════════════════════════════════════ */}
            <AnimatePresence>
                {showModuleForm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
                        onClick={(e) => { if (e.target === e.currentTarget) setShowModuleForm(null); }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4"
                        >
                            <div className="flex items-center justify-between p-6 border-b border-slate-100">
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingModule ? 'Editar Módulo' : 'Nuevo Módulo'}
                                </h2>
                                <button
                                    onClick={() => setShowModuleForm(null)}
                                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Título del Módulo *</label>
                                    <input
                                        type="text"
                                        value={moduleForm.title}
                                        onChange={(e) => setModuleForm(prev => ({ ...prev, title: e.target.value }))}
                                        placeholder="Ej: Introducción a la Ley Karin"
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                    />
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
                                    <textarea
                                        value={moduleForm.description}
                                        onChange={(e) => setModuleForm(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="Breve descripción del contenido del módulo..."
                                        rows={2}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm resize-none"
                                    />
                                </div>

                                {/* Duration */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Duración (minutos)</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={moduleForm.duration}
                                        onChange={(e) => setModuleForm(prev => ({ ...prev, duration: parseInt(e.target.value) || 1 }))}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                    />
                                </div>

                                {/* YouTube URL */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        <span className="flex items-center gap-2">
                                            <Youtube className="w-4 h-4 text-red-500" />
                                            Link de YouTube
                                        </span>
                                    </label>
                                    <input
                                        type="text"
                                        value={moduleForm.youtubeUrl}
                                        onChange={(e) => setModuleForm(prev => ({ ...prev, youtubeUrl: e.target.value }))}
                                        placeholder="Pega el link de YouTube aquí: https://www.youtube.com/watch?v=..."
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                                    />
                                    {moduleForm.youtubeUrl && (
                                        <div className="mt-2">
                                            {(() => {
                                                const ytId = extractYouTubeId(moduleForm.youtubeUrl);
                                                if (ytId && ytId !== 'dQw4w9WgXcQ') {
                                                    return (
                                                        <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-xl">
                                                            <div className="w-20 h-12 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                                <img
                                                                    src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`}
                                                                    alt="Preview"
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-xs font-medium text-green-700 flex items-center gap-1">
                                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                                    Video ID detectado: {ytId}
                                                                </p>
                                                                <a
                                                                    href={`https://youtube.com/watch?v=${ytId}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-[11px] text-green-600 hover:text-green-700 flex items-center gap-1 mt-0.5"
                                                                >
                                                                    Ver en YouTube <ExternalLink className="w-2.5 h-2.5" />
                                                                </a>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <p className="text-xs text-amber-600 flex items-center gap-1 px-3 py-2 bg-amber-50 rounded-xl">
                                                        <AlertTriangle className="w-3.5 h-3.5" />
                                                        No se pudo detectar un ID de video válido
                                                    </p>
                                                );
                                            })()}
                                        </div>
                                    )}
                                    <p className="text-[11px] text-slate-400 mt-1.5">
                                        Formatos aceptados: youtube.com/watch?v=..., youtu.be/..., o directamente el ID del video
                                    </p>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-100">
                                <button
                                    onClick={() => setShowModuleForm(null)}
                                    className="px-5 py-2.5 text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 text-sm font-medium transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={saveModule}
                                    disabled={!moduleForm.title.trim()}
                                    className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Save className="w-4 h-4" />
                                    {editingModule ? 'Guardar Cambios' : 'Agregar Módulo'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══════════════════════════════════════════════════════ */}
            {/* DELETE CONFIRMATION DIALOG */}
            {/* ═══════════════════════════════════════════════════════ */}
            <AnimatePresence>
                {confirmDelete && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center"
                        onClick={(e) => { if (e.target === e.currentTarget) setConfirmDelete(null); }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                                    <AlertTriangle className="w-6 h-6 text-red-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">
                                        Eliminar {confirmDelete.type === 'course' ? 'Curso' : 'Módulo'}
                                    </h3>
                                    <p className="text-sm text-slate-500">Esta acción no se puede deshacer</p>
                                </div>
                            </div>
                            <p className="text-sm text-slate-600 mb-6">
                                ¿Estás seguro que deseas eliminar <strong>&quot;{confirmDelete.name}&quot;</strong>?
                                {confirmDelete.type === 'course' && ' Todos los módulos asociados también serán eliminados.'}
                            </p>
                            <div className="flex items-center justify-end gap-3">
                                <button
                                    onClick={() => setConfirmDelete(null)}
                                    className="px-5 py-2.5 text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 text-sm font-medium transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => {
                                        if (confirmDelete.type === 'course') {
                                            handleDeleteCourse(confirmDelete.courseId);
                                        } else if (confirmDelete.moduleId) {
                                            handleDeleteModule(confirmDelete.courseId, confirmDelete.moduleId);
                                        }
                                    }}
                                    className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm font-medium transition-colors inline-flex items-center gap-2"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Eliminar
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
