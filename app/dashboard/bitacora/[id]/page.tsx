'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import {
    ArrowLeft,
    Calendar,
    Clock,
    MapPin,
    Users,
    FileText,
    CheckCircle2,
    ListTodo,
    Download,
    Edit3,
    Trash2,
    Timer,
    Mic,
    FileAudio,
    Play,
    ChevronDown,
    ChevronUp,
    AlertTriangle,
    Volume2,
} from 'lucide-react';
import { Meeting, MeetingStatus, TaskStatus, Priority, ComplianceCategory } from '@/types';
import Link from 'next/link';

// ═══════════════════════════════════════════════════════════
// DEMO: Detalle completo de una reunión
// ═══════════════════════════════════════════════════════════
const DEMO_MEETING_DETAIL: Record<string, Meeting & { transcript?: string }> = {
    'meet-001': {
        id: 'meet-001',
        tenantId: 'tenant-001',
        createdBy: 'user-admin',
        createdAt: new Date('2026-02-13'),
        updatedAt: new Date('2026-02-14'),
        title: 'Reunión Quincenal Comité de Cumplimiento',
        date: new Date('2026-02-14'),
        time: '10:00',
        location: 'Sala de Directorio, Piso 5',
        duration: 75,
        attendees: [
            { id: 'a1', name: 'Romina Ulloa', email: 'romina@mineralosandes.cl', role: 'Encargada de Cumplimiento', attended: true },
            { id: 'a2', name: 'Carlos Méndez', email: 'cmendez@mineralosandes.cl', role: 'Gerente General', attended: true },
            { id: 'a3', name: 'Patricia Lagos', email: 'plagos@mineralosandes.cl', role: 'Jefa RRHH', attended: true },
            { id: 'a4', name: 'Roberto Silva', email: 'rsilva@mineralosandes.cl', role: 'Prevencionista de Riesgos', attended: true },
            { id: 'a5', name: 'Andrea Muñoz', email: 'amunoz@mineralosandes.cl', role: 'Asesora Legal', attended: true },
            { id: 'a6', name: 'Diego Ramírez', email: 'dramirez@mineralosandes.cl', role: 'Jefe de Operaciones', attended: true },
            { id: 'a7', name: 'Francisca Torres', email: 'ftorres@mineralosandes.cl', role: 'Coordinadora Ambiental', attended: false },
            { id: 'a8', name: 'Miguel Espinoza', email: 'mespinoza@mineralosandes.cl', role: 'Representante Trabajadores', attended: true },
        ],
        topics: [
            { id: 't1', title: 'Revisión estado Plan de Prevención Delictiva', description: 'Análisis del avance del 72% en el plan de prevención. Se revisaron las brechas pendientes en el área de control de proveedores.', category: ComplianceCategory.PENAL },
            { id: 't2', title: 'Capacitaciones pendientes Q1 2026', description: 'Se identificaron 3 capacitaciones pendientes: Ley Karin, Protocolos de Seguridad Minera y Gestión Ambiental.', category: ComplianceCategory.LABORAL },
            { id: 't3', title: 'Incidente ambiental sector norte', description: 'Reporte del incidente de vertimiento controlado en sector norte. Se tomaron medidas correctivas inmediatas.', category: ComplianceCategory.MEDIOAMBIENTAL },
            { id: 't4', title: 'Actualización protocolo de denuncias', description: 'Revisión del canal de denuncias interno. Se propone implementar canal anónimo digital.', category: ComplianceCategory.PENAL },
        ],
        agreements: [
            { id: 'ag1', description: 'Implementar canal de denuncias anónimo digital antes del 15 de marzo', priority: Priority.HIGH },
            { id: 'ag2', description: 'Completar programa de capacitaciones Q1 antes del 31 de marzo', priority: Priority.HIGH },
            { id: 'ag3', description: 'Enviar informe de incidente ambiental a la autoridad competente', priority: Priority.MEDIUM },
        ],
        nextSteps: [
            { id: 'ns1', description: 'Evaluar plataformas de canal de denuncias (EthicsPoint, NAVEX)', responsible: 'Andrea Muñoz', dueDate: new Date('2026-02-28'), status: TaskStatus.IN_PROGRESS },
            { id: 'ns2', description: 'Programar capacitación Ley Karin para todos los supervisores', responsible: 'Patricia Lagos', dueDate: new Date('2026-03-07'), status: TaskStatus.PENDING },
            { id: 'ns3', description: 'Elaborar informe de incidente ambiental con medidas correctivas', responsible: 'Francisca Torres', dueDate: new Date('2026-02-21'), status: TaskStatus.PENDING },
            { id: 'ns4', description: 'Actualizar Manual de Prevención de Delitos con nuevos controles', responsible: 'Romina Ulloa', dueDate: new Date('2026-03-15'), status: TaskStatus.PENDING },
            { id: 'ns5', description: 'Realizar simulacro de emergencia sector norte', responsible: 'Roberto Silva', dueDate: new Date('2026-03-01'), status: TaskStatus.PENDING },
        ],
        status: MeetingStatus.COMPLETED,
        transcript: 'Buenos días a todos. Damos inicio a la reunión quincenal del comité de cumplimiento de Minera Los Andes. En primer lugar, revisaremos el estado del plan de prevención delictiva. Como pueden ver en el informe, llevamos un 72% de avance. Las brechas principales están en el área de control de proveedores, donde necesitamos implementar un proceso de due diligence más robusto. En segundo lugar, tenemos pendientes tres capacitaciones para el primer trimestre: la capacitación sobre Ley Karin, los protocolos de seguridad minera y la gestión ambiental. Respecto al incidente ambiental del sector norte, Roberto nos dará un reporte detallado...',
    },
    'meet-002': {
        id: 'meet-002',
        tenantId: 'tenant-001',
        createdBy: 'user-admin',
        createdAt: new Date('2026-02-06'),
        updatedAt: new Date('2026-02-07'),
        title: 'Revisión Protocolos de Seguridad Mina',
        date: new Date('2026-02-07'),
        time: '09:00',
        location: 'Oficina Terreno - Faena Norte',
        duration: 90,
        attendees: [
            { id: 'a1', name: 'Roberto Silva', email: 'rsilva@mineralosandes.cl', role: 'Prevencionista', attended: true },
            { id: 'a2', name: 'Diego Ramírez', email: 'dramirez@mineralosandes.cl', role: 'Jefe Operaciones', attended: true },
        ],
        topics: [
            { id: 't1', title: 'Auditoría protocolos de seguridad', description: 'Revisión de protocolos vigentes.', category: ComplianceCategory.SEGURIDAD },
        ],
        agreements: [
            { id: 'ag1', description: 'Actualizar protocolo de trabajo en altura', priority: Priority.HIGH },
        ],
        nextSteps: [
            { id: 'ns1', description: 'Revisar EPP del personal de faena', responsible: 'Roberto Silva', dueDate: new Date('2026-02-14'), status: TaskStatus.COMPLETED },
        ],
        status: MeetingStatus.COMPLETED,
    },
};

export default function MeetingDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { selectedTenant } = useTenant();
    const [meeting, setMeeting] = useState<(Meeting & { transcript?: string }) | null>(null);
    const [loading, setLoading] = useState(true);
    const [showTranscript, setShowTranscript] = useState(false);
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
        attendees: true,
        topics: true,
        agreements: true,
        nextSteps: true,
    });

    const meetingId = params.id as string;

    useEffect(() => {
        // Load demo data
        const demo = DEMO_MEETING_DETAIL[meetingId];
        if (demo) {
            setMeeting(demo);
        }
        setLoading(false);
    }, [meetingId]);

    if (!selectedTenant) return null;

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
            </div>
        );
    }

    if (!meeting) {
        return (
            <div className="max-w-3xl mx-auto text-center py-20">
                <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-slate-900 mb-2">Reunión no encontrada</h2>
                <p className="text-slate-500 mb-4">La reunión que buscas no existe o fue eliminada.</p>
                <Link
                    href="/dashboard/bitacora"
                    className="text-primary-600 font-medium hover:underline"
                >
                    ← Volver a Bitácora
                </Link>
            </div>
        );
    }

    const toggleSection = (section: string) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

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

    const getTaskStatusColor = (status: TaskStatus) => {
        switch (status) {
            case TaskStatus.PENDING: return 'bg-slate-100 text-slate-600';
            case TaskStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-700';
            case TaskStatus.COMPLETED: return 'bg-emerald-100 text-emerald-700';
            case TaskStatus.OVERDUE: return 'bg-red-100 text-red-700';
        }
    };

    const getTaskStatusLabel = (status: TaskStatus) => {
        switch (status) {
            case TaskStatus.PENDING: return 'Pendiente';
            case TaskStatus.IN_PROGRESS: return 'En Progreso';
            case TaskStatus.COMPLETED: return 'Completada';
            case TaskStatus.OVERDUE: return 'Vencida';
        }
    };

    const getPriorityColor = (p: Priority) => {
        switch (p) {
            case Priority.HIGH: return 'bg-red-100 text-red-700';
            case Priority.MEDIUM: return 'bg-amber-100 text-amber-700';
            case Priority.LOW: return 'bg-green-100 text-green-700';
        }
    };

    const getPriorityLabel = (p: Priority) => {
        switch (p) {
            case Priority.HIGH: return 'Alta';
            case Priority.MEDIUM: return 'Media';
            case Priority.LOW: return 'Baja';
        }
    };

    const getCategoryColor = (cat: ComplianceCategory) => {
        switch (cat) {
            case ComplianceCategory.PENAL: return 'bg-red-50 text-red-700 border-red-200';
            case ComplianceCategory.LABORAL: return 'bg-blue-50 text-blue-700 border-blue-200';
            case ComplianceCategory.MEDIOAMBIENTAL: return 'bg-green-50 text-green-700 border-green-200';
            case ComplianceCategory.SEGURIDAD: return 'bg-orange-50 text-orange-700 border-orange-200';
        }
    };

    const getCategoryLabel = (cat: ComplianceCategory) => {
        switch (cat) {
            case ComplianceCategory.PENAL: return 'Penal';
            case ComplianceCategory.LABORAL: return 'Laboral';
            case ComplianceCategory.MEDIOAMBIENTAL: return 'Medioambiental';
            case ComplianceCategory.SEGURIDAD: return 'Seguridad';
        }
    };

    const attendedCount = meeting.attendees.filter(a => a.attended).length;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                    <Link
                        href="/dashboard/bitacora"
                        className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 
                                 hover:bg-slate-50 transition-colors mt-1"
                    >
                        <ArrowLeft className="w-5 h-5 text-slate-600" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                                {getStatusLabel(meeting.status)}
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">{meeting.title}</h1>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mt-1">
                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {meeting.date.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {meeting.time}</span>
                            <span className="flex items-center gap-1"><Timer className="w-4 h-4" /> {meeting.duration} min</span>
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {meeting.location}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                        onClick={() => {/* TODO: Export PDF */ }}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 
                                 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        <span className="hidden sm:inline">PDF</span>
                    </button>
                    <Link
                        href={`/dashboard/bitacora/${meetingId}/edit`}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white 
                                 bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors"
                    >
                        <Edit3 className="w-4 h-4" />
                        <span className="hidden sm:inline">Editar</span>
                    </Link>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/60 p-4 text-center">
                    <Users className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                    <p className="text-xl font-bold text-slate-900">{attendedCount}/{meeting.attendees.length}</p>
                    <p className="text-xs text-slate-500">Asistentes</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/60 p-4 text-center">
                    <FileText className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-xl font-bold text-slate-900">{meeting.topics.length}</p>
                    <p className="text-xs text-slate-500">Temas</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/60 p-4 text-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                    <p className="text-xl font-bold text-slate-900">{meeting.agreements.length}</p>
                    <p className="text-xs text-slate-500">Acuerdos</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/60 p-4 text-center">
                    <ListTodo className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                    <p className="text-xl font-bold text-slate-900">{meeting.nextSteps.length}</p>
                    <p className="text-xs text-slate-500">Compromisos</p>
                </div>
            </div>

            {/* Transcript Section */}
            {meeting.transcript && (
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                    <button
                        onClick={() => setShowTranscript(!showTranscript)}
                        className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Volume2 className="w-5 h-5 text-purple-600" />
                            </div>
                            <div className="text-left">
                                <p className="font-semibold text-slate-900">Transcripción del Audio</p>
                                <p className="text-xs text-slate-500">{meeting.transcript.split(' ').length} palabras</p>
                            </div>
                        </div>
                        {showTranscript ? (
                            <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                            <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                    </button>
                    {showTranscript && (
                        <div className="px-5 pb-5">
                            <div className="bg-slate-50 rounded-xl p-4 max-h-64 overflow-y-auto">
                                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                                    {meeting.transcript}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Attendees */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                <button
                    onClick={() => toggleSection('attendees')}
                    className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                            <Users className="w-5 h-5 text-blue-600" />
                        </div>
                        <span className="font-semibold text-slate-900">Asistentes ({attendedCount}/{meeting.attendees.length})</span>
                    </div>
                    {expandedSections.attendees ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>
                {expandedSections.attendees && (
                    <div className="px-5 pb-5">
                        <div className="space-y-2">
                            {meeting.attendees.map((att) => (
                                <div key={att.id} className={`flex items-center gap-3 p-3 rounded-xl ${att.attended ? 'bg-slate-50' : 'bg-red-50/50'}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${att.attended ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-600'
                                        }`}>
                                        {att.name.charAt(0)}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`text-sm font-medium ${att.attended ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
                                            {att.name}
                                        </p>
                                        <p className="text-xs text-slate-500">{att.role}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full ${att.attended ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                                        }`}>
                                        {att.attended ? '✓ Asistió' : '✗ Ausente'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Topics */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                <button
                    onClick={() => toggleSection('topics')}
                    className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                            <FileText className="w-5 h-5 text-green-600" />
                        </div>
                        <span className="font-semibold text-slate-900">Temas Tratados ({meeting.topics.length})</span>
                    </div>
                    {expandedSections.topics ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>
                {expandedSections.topics && (
                    <div className="px-5 pb-5 space-y-3">
                        {meeting.topics.map((topic, i) => (
                            <div key={topic.id} className="p-4 bg-slate-50 rounded-xl">
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                                        {i + 1}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <h4 className="font-semibold text-slate-900">{topic.title}</h4>
                                            {topic.category && (
                                                <span className={`flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-medium border ${getCategoryColor(topic.category)}`}>
                                                    {getCategoryLabel(topic.category)}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-600 mt-1">{topic.description}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Agreements */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                <button
                    onClick={() => toggleSection('agreements')}
                    className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        </div>
                        <span className="font-semibold text-slate-900">Acuerdos ({meeting.agreements.length})</span>
                    </div>
                    {expandedSections.agreements ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>
                {expandedSections.agreements && (
                    <div className="px-5 pb-5 space-y-2">
                        {meeting.agreements.map((agr, i) => (
                            <div key={agr.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-slate-800 flex-1">{agr.description}</p>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${getPriorityColor(agr.priority)}`}>
                                    {getPriorityLabel(agr.priority)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Next Steps / Tasks */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                <button
                    onClick={() => toggleSection('nextSteps')}
                    className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                            <ListTodo className="w-5 h-5 text-purple-600" />
                        </div>
                        <span className="font-semibold text-slate-900">Compromisos ({meeting.nextSteps.length})</span>
                    </div>
                    {expandedSections.nextSteps ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>
                {expandedSections.nextSteps && (
                    <div className="px-5 pb-5 space-y-3">
                        {meeting.nextSteps.map((step) => (
                            <div key={step.id} className="p-4 bg-slate-50 rounded-xl">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <p className="text-sm font-medium text-slate-900">{step.description}</p>
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${getTaskStatusColor(step.status)}`}>
                                        {getTaskStatusLabel(step.status)}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                        <Users className="w-3.5 h-3.5" />
                                        {step.responsible}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {step.dueDate.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-2">
                <Link
                    href="/dashboard/bitacora"
                    className="text-sm text-slate-500 hover:text-slate-700 font-medium"
                >
                    ← Volver a Bitácora
                </Link>
                <button
                    onClick={() => {/* TODO: Export PDF */ }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-600 to-orange-700 
                             text-white rounded-xl font-medium shadow-lg shadow-orange-500/25 
                             hover:shadow-xl hover:scale-[1.02] transition-all"
                >
                    <Download className="w-4 h-4" />
                    Exportar Acta PDF
                </button>
            </div>
        </div>
    );
}
