'use client';

import { useState } from 'react';
import { useTenant } from '@/contexts/TenantContext';
import { usePaginatedMeetings } from '@/lib/usePagination';
import { SkeletonCard } from '@/components/SkeletonLoaders';
import {
    Calendar,
    Plus,
    Users,
    CheckCircle2,
    Clock,
    AlertCircle,
    FileText,
    MapPin,
    TrendingUp,
    Search,
    Mic,
    FileAudio,
    ChevronRight,
    RefreshCw,
    Loader2,
} from 'lucide-react';
import { MeetingStatus } from '@/types';
import Link from 'next/link';

// ═══════════════════════════════════════════════════════════
// BITÁCORA DE REUNIONES — Firestore + Paginación (ME-07)
// ═══════════════════════════════════════════════════════════

const STATUS_FILTER_OPTIONS = [
    { value: 'all', label: 'Todas' },
    { value: MeetingStatus.COMPLETED, label: 'Completadas' },
    { value: MeetingStatus.SCHEDULED, label: 'Programadas' },
] as const;

type FilterValue = 'all' | MeetingStatus;

const STATUS_COLORS: Record<string, string> = {
    [MeetingStatus.SCHEDULED]: 'bg-amber-100 text-amber-700',
    [MeetingStatus.COMPLETED]: 'bg-emerald-100 text-emerald-700',
    [MeetingStatus.CANCELLED]: 'bg-red-100 text-red-700',
};

const STATUS_LABELS: Record<string, string> = {
    [MeetingStatus.SCHEDULED]: 'Programada',
    [MeetingStatus.COMPLETED]: 'Completada',
    [MeetingStatus.CANCELLED]: 'Cancelada',
};

export default function BitacoraPage() {
    const { selectedTenant } = useTenant();
    const [filter, setFilter] = useState<FilterValue>('all');
    const [searchQuery, setSearchQuery] = useState('');

    // ✅ ME-07: Paginación con startAfter cursor
    const {
        meetings,
        loading,
        loadingMore,
        hasMore,
        error,
        loadMore,
        reset,
    } = usePaginatedMeetings(
        selectedTenant?.id,
        10, // page size
        filter === 'all' ? undefined : filter as MeetingStatus
    );

    if (!selectedTenant) return null;

    // Filtro de búsqueda local (sobre la página actual — no afecta cursor)
    const filteredMeetings = searchQuery.trim()
        ? meetings.filter(m =>
            m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (m.location ?? '').toLowerCase().includes(searchQuery.toLowerCase())
        )
        : meetings;

    // Stats derivadas de los items ya cargados
    const completedCount = meetings.filter(m => m.status === MeetingStatus.COMPLETED).length;
    const scheduledCount = meetings.filter(m => m.status === MeetingStatus.SCHEDULED).length;
    const withAudioCount = meetings.filter(m => (m as any).hasAudio).length;
    const nextMeeting = meetings
        .filter(m => m.status === MeetingStatus.SCHEDULED && m.date > new Date())
        .sort((a, b) => a.date.getTime() - b.date.getTime())[0];

    const stats = [
        {
            name: 'Cargadas',
            value: meetings.length.toString() + (hasMore ? '+' : ''),
            icon: Calendar,
            color: 'text-blue-600',
            bg: 'bg-blue-100',
        },
        {
            name: 'Completadas',
            value: completedCount.toString(),
            icon: CheckCircle2,
            color: 'text-emerald-600',
            bg: 'bg-emerald-100',
        },
        {
            name: 'Con Audio',
            value: withAudioCount.toString(),
            icon: Mic,
            color: 'text-purple-600',
            bg: 'bg-purple-100',
        },
        {
            name: 'Próxima Reunión',
            value: nextMeeting
                ? nextMeeting.date.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })
                : 'Sin programar',
            icon: TrendingUp,
            color: 'text-orange-600',
            bg: 'bg-orange-100',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-1">
                        Bitácora de Reuniones
                    </h1>
                    <p className="text-slate-600">
                        Documenta y gestiona las reuniones de cumplimiento de {selectedTenant.name}
                    </p>
                </div>
                <Link
                    href="/dashboard/bitacora/new"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-600 to-orange-700 
                             text-white rounded-xl font-medium shadow-lg shadow-orange-500/25 
                             hover:shadow-xl hover:scale-[1.02] transition-all"
                >
                    <Plus className="w-5 h-5" />
                    <span>Nueva Reunión</span>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.name} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                            <div className={`w-11 h-11 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                                <Icon className={`w-5 h-5 ${stat.color}`} />
                            </div>
                            <p className="text-2xl font-bold text-slate-900 mb-0.5">{stat.value}</p>
                            <p className="text-sm text-slate-500">{stat.name}</p>
                        </div>
                    );
                })}
            </div>

            {/* Info Banner */}
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/60 rounded-2xl p-5">
                <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Mic className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 mb-1">🎙️ Graba tus reuniones</h3>
                        <p className="text-sm text-slate-700">
                            Ahora puedes grabar el audio de tus reuniones directamente desde el navegador.
                            La transcripción en tiempo real genera automáticamente el acta de la reunión.
                        </p>
                    </div>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Buscar en reuniones cargadas..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl
                                 text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                    />
                </div>
                <div className="flex gap-2">
                    {STATUS_FILTER_OPTIONS.map((f) => (
                        <button
                            key={f.value}
                            onClick={() => {
                                setFilter(f.value as FilterValue);
                                setSearchQuery('');
                            }}
                            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                                filter === f.value
                                    ? 'bg-primary-600 text-white shadow-sm'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Error state */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-4">
                    <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
                    <div className="flex-1">
                        <p className="text-sm font-medium text-red-700">{error}</p>
                    </div>
                    <button
                        onClick={reset}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 
                                 bg-red-100 rounded-lg hover:bg-red-200 transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Reintentar
                    </button>
                </div>
            )}

            {/* Meetings List */}
            <div>
                {loading ? (
                    <div className="space-y-3">
                        <SkeletonCard />
                        <SkeletonCard />
                        <SkeletonCard />
                    </div>
                ) : filteredMeetings.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-12 text-center shadow-sm">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertCircle className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                            {searchQuery ? 'Sin resultados' : 'No hay reuniones todavía'}
                        </h3>
                        <p className="text-slate-500 mb-6">
                            {searchQuery
                                ? 'Intenta con otros términos de búsqueda'
                                : 'Comienza creando tu primera reunión de cumplimiento'}
                        </p>
                        {!searchQuery && (
                            <Link
                                href="/dashboard/bitacora/new"
                                className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-600 to-orange-700 
                                         text-white rounded-xl font-medium shadow-lg shadow-orange-500/25"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Crear Primera Reunión</span>
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filteredMeetings.map((meeting) => (
                            <Link
                                key={meeting.id}
                                href={`/dashboard/bitacora/${meeting.id}`}
                                className="block bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm
                                         hover:shadow-md hover:border-slate-300 transition-all duration-300 group"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="w-12 h-12 bg-gradient-to-br from-orange-600 to-orange-700 
                                                      rounded-xl flex items-center justify-center flex-shrink-0
                                                      shadow-lg shadow-orange-500/20">
                                            <Calendar className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-700 
                                                         transition-colors mb-1 truncate">
                                                {meeting.title}
                                            </h3>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    <span>{meeting.date.toLocaleDateString('es-CL', {
                                                        weekday: 'short', day: 'numeric', month: 'short'
                                                    })}</span>
                                                </div>
                                                {(meeting as any).time && (
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        <span>{(meeting as any).time}{(meeting as any).duration ? ` (${(meeting as any).duration} min)` : ''}</span>
                                                    </div>
                                                )}
                                                {(meeting as any).location && (
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="w-3.5 h-3.5" />
                                                        <span className="truncate max-w-[200px]">{(meeting as any).location}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[meeting.status] ?? 'bg-slate-100 text-slate-600'}`}>
                                            {STATUS_LABELS[meeting.status] ?? meeting.status}
                                        </span>
                                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary-500 
                                                              group-hover:translate-x-1 transition-all" />
                                    </div>
                                </div>

                                {/* Meeting Metrics */}
                                <div className="flex items-center gap-5 text-sm text-slate-500 pl-16">
                                    {(meeting as any).attendeesCount !== undefined && (
                                        <div className="flex items-center gap-1.5">
                                            <Users className="w-4 h-4" />
                                            <span>{(meeting as any).attendeesCount} asistentes</span>
                                        </div>
                                    )}
                                    {meeting.topics && (
                                        <div className="flex items-center gap-1.5">
                                            <FileText className="w-4 h-4" />
                                            <span>{meeting.topics.length} temas</span>
                                        </div>
                                    )}
                                    {meeting.agreements && (
                                        <div className="flex items-center gap-1.5">
                                            <CheckCircle2 className="w-4 h-4" />
                                            <span>{meeting.agreements.length} acuerdos</span>
                                        </div>
                                    )}
                                    {(meeting as any).hasAudio && (
                                        <div className="flex items-center gap-1.5 text-purple-600">
                                            <FileAudio className="w-4 h-4" />
                                            <span>Audio{(meeting as any).hasTranscript ? ' + Transcripción' : ''}</span>
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}

                        {/* ✅ ME-07: Load More button con cursor startAfter */}
                        {hasMore && (
                            <div className="pt-2 flex justify-center">
                                <button
                                    onClick={loadMore}
                                    disabled={loadingMore}
                                    className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 
                                             rounded-xl text-sm font-medium text-slate-700 
                                             hover:bg-slate-50 hover:border-slate-300 
                                             disabled:opacity-60 disabled:cursor-not-allowed
                                             transition-all shadow-sm"
                                >
                                    {loadingMore ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Cargando...
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="w-4 h-4" />
                                            Cargar más reuniones
                                        </>
                                    )}
                                </button>
                            </div>
                        )}

                        {/* Fin de lista */}
                        {!hasMore && meetings.length >= 10 && (
                            <p className="text-center text-xs text-slate-400 pt-2">
                                {meetings.length} reuniones cargadas · Fin de la lista
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
