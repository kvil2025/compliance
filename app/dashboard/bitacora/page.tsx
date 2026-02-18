'use client';

import { useState, useEffect } from 'react';
import { useTenant } from '@/contexts/TenantContext';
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
} from 'lucide-react';
import { MeetingStatus } from '@/types';
import Link from 'next/link';

// ═══════════════════════════════════════════════════════════
// DEMO DATA — Reuniones de ejemplo por tenant
// ═══════════════════════════════════════════════════════════
interface MeetingSummary {
    id: string;
    tenantId: string;
    title: string;
    date: Date;
    time: string;
    location: string;
    attendeesCount: number;
    topicsCount: number;
    agreementsCount: number;
    nextStepsCount: number;
    status: MeetingStatus;
    hasAudio: boolean;
    hasTranscript: boolean;
    duration: number; // minutes
}

const DEMO_MEETINGS: MeetingSummary[] = [
    {
        id: 'meet-001',
        tenantId: 'tenant-001',
        title: 'Reunión Quincenal Comité de Cumplimiento',
        date: new Date('2026-02-14'),
        time: '10:00',
        location: 'Sala de Directorio, Piso 5',
        attendeesCount: 8,
        topicsCount: 4,
        agreementsCount: 3,
        nextStepsCount: 5,
        status: MeetingStatus.COMPLETED,
        hasAudio: true,
        hasTranscript: true,
        duration: 75,
    },
    {
        id: 'meet-002',
        tenantId: 'tenant-001',
        title: 'Revisión Protocolos de Seguridad Mina',
        date: new Date('2026-02-07'),
        time: '09:00',
        location: 'Oficina Terreno - Faena Norte',
        attendeesCount: 12,
        topicsCount: 6,
        agreementsCount: 4,
        nextStepsCount: 8,
        status: MeetingStatus.COMPLETED,
        hasAudio: true,
        hasTranscript: true,
        duration: 90,
    },
    {
        id: 'meet-003',
        tenantId: 'tenant-001',
        title: 'Comité Paritario - Enero 2026',
        date: new Date('2026-01-31'),
        time: '15:00',
        location: 'Sala Reuniones, Oficina Central',
        attendeesCount: 6,
        topicsCount: 3,
        agreementsCount: 2,
        nextStepsCount: 4,
        status: MeetingStatus.COMPLETED,
        hasAudio: false,
        hasTranscript: false,
        duration: 45,
    },
    {
        id: 'meet-004',
        tenantId: 'tenant-001',
        title: 'Reunión Quincenal - Próxima',
        date: new Date('2026-02-28'),
        time: '10:00',
        location: 'Sala de Directorio, Piso 5',
        attendeesCount: 0,
        topicsCount: 2,
        agreementsCount: 0,
        nextStepsCount: 0,
        status: MeetingStatus.SCHEDULED,
        hasAudio: false,
        hasTranscript: false,
        duration: 60,
    },
    // Tenant 2
    {
        id: 'meet-005',
        tenantId: 'tenant-002',
        title: 'Reunión Semanal Prevención de Riesgos',
        date: new Date('2026-02-12'),
        time: '08:30',
        location: 'Oficina Obra - Concepción Centro',
        attendeesCount: 15,
        topicsCount: 5,
        agreementsCount: 3,
        nextStepsCount: 6,
        status: MeetingStatus.COMPLETED,
        hasAudio: true,
        hasTranscript: false,
        duration: 60,
    },
    {
        id: 'meet-006',
        tenantId: 'tenant-002',
        title: 'Charla de Seguridad - Trabajo en Altura',
        date: new Date('2026-02-10'),
        time: '07:00',
        location: 'Terreno - Obra Edificio Pacífico',
        attendeesCount: 22,
        topicsCount: 3,
        agreementsCount: 2,
        nextStepsCount: 3,
        status: MeetingStatus.COMPLETED,
        hasAudio: false,
        hasTranscript: false,
        duration: 30,
    },
    // Tenant 3
    {
        id: 'meet-007',
        tenantId: 'tenant-003',
        title: 'Revisión Protocolo COVID y Riesgos Biológicos',
        date: new Date('2026-02-13'),
        time: '11:00',
        location: 'Sala Biobío, Los Ángeles',
        attendeesCount: 5,
        topicsCount: 3,
        agreementsCount: 2,
        nextStepsCount: 4,
        status: MeetingStatus.COMPLETED,
        hasAudio: true,
        hasTranscript: true,
        duration: 55,
    },
];

export default function BitacoraPage() {
    const { selectedTenant } = useTenant();
    const [meetings, setMeetings] = useState<MeetingSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!selectedTenant) return;

        // Load demo data filtered by tenant
        const tenantMeetings = DEMO_MEETINGS.filter(m => m.tenantId === selectedTenant.id);
        setMeetings(tenantMeetings);
        setLoading(false);

        // TODO: Replace with Firestore fetch when ready
        // fetchFromFirestore(selectedTenant.id);
    }, [selectedTenant]);

    if (!selectedTenant) return null;

    const filteredMeetings = meetings.filter(meeting => {
        const matchesFilter = filter === 'all' || meeting.status === filter;
        const matchesSearch = searchQuery === '' ||
            meeting.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            meeting.location.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const completedCount = meetings.filter(m => m.status === MeetingStatus.COMPLETED).length;
    const scheduledCount = meetings.filter(m => m.status === MeetingStatus.SCHEDULED).length;
    const withAudioCount = meetings.filter(m => m.hasAudio).length;
    const nextMeeting = meetings
        .filter(m => m.status === MeetingStatus.SCHEDULED && m.date > new Date())
        .sort((a, b) => a.date.getTime() - b.date.getTime())[0];

    const stats = [
        {
            name: 'Total Reuniones',
            value: meetings.length.toString(),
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

    const getStatusColor = (status: MeetingStatus) => {
        switch (status) {
            case MeetingStatus.SCHEDULED: return 'bg-amber-100 text-amber-700';
            case MeetingStatus.COMPLETED: return 'bg-emerald-100 text-emerald-700';
            case MeetingStatus.CANCELLED: return 'bg-red-100 text-red-700';
        }
    };

    const getStatusLabel = (status: MeetingStatus) => {
        switch (status) {
            case MeetingStatus.SCHEDULED: return 'Programada';
            case MeetingStatus.COMPLETED: return 'Completada';
            case MeetingStatus.CANCELLED: return 'Cancelada';
        }
    };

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
                        placeholder="Buscar reuniones..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl
                                 text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                    />
                </div>
                <div className="flex gap-2">
                    {(['all', 'completed', 'scheduled'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${filter === f
                                    ? 'bg-primary-600 text-white shadow-sm'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                        >
                            {f === 'all' ? 'Todas' : f === 'completed' ? 'Completadas' : 'Programadas'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Meetings List */}
            <div>
                {loading ? (
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-12 text-center shadow-sm">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mx-auto mb-4" />
                        <p className="text-slate-500">Cargando reuniones...</p>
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
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    <span>{meeting.time} ({meeting.duration} min)</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    <span className="truncate max-w-[200px]">{meeting.location}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                                            {getStatusLabel(meeting.status)}
                                        </span>
                                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary-500 
                                                              group-hover:translate-x-1 transition-all" />
                                    </div>
                                </div>

                                {/* Meeting Metrics */}
                                <div className="flex items-center gap-5 text-sm text-slate-500 pl-16">
                                    <div className="flex items-center gap-1.5">
                                        <Users className="w-4 h-4" />
                                        <span>{meeting.attendeesCount} asistentes</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <FileText className="w-4 h-4" />
                                        <span>{meeting.topicsCount} temas</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>{meeting.agreementsCount} acuerdos</span>
                                    </div>
                                    {meeting.hasAudio && (
                                        <div className="flex items-center gap-1.5 text-purple-600">
                                            <FileAudio className="w-4 h-4" />
                                            <span>Audio {meeting.hasTranscript ? '+ Transcripción' : ''}</span>
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
