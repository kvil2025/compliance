'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import { AudioRecorder } from '@/components/AudioRecorder';
import {
    ArrowLeft,
    Calendar,
    Clock,
    MapPin,
    Users,
    FileText,
    CheckCircle2,
    ListTodo,
    Plus,
    X,
    Save,
    Loader2,
    Mic,
    Timer,
} from 'lucide-react';
import { Attendee, Topic, Agreement, NextStep, MeetingStatus, TaskStatus, Priority, ComplianceCategory } from '@/types';
import Link from 'next/link';

// ═══════════════════════════════════════════════════════════
// Formulario Multi-step para Nueva Reunión
// Con grabación de audio y transcripción en vivo
// ═══════════════════════════════════════════════════════════

type Step = 'basics' | 'audio' | 'attendees' | 'topics' | 'agreements' | 'review';

const STEPS: { key: Step; label: string; icon: React.ElementType }[] = [
    { key: 'basics', label: 'Datos', icon: Calendar },
    { key: 'audio', label: 'Audio', icon: Mic },
    { key: 'attendees', label: 'Asistentes', icon: Users },
    { key: 'topics', label: 'Temas', icon: FileText },
    { key: 'agreements', label: 'Acuerdos', icon: CheckCircle2 },
    { key: 'review', label: 'Resumen', icon: ListTodo },
];

export default function NewMeetingPage() {
    const router = useRouter();
    const { selectedTenant } = useTenant();
    const [currentStep, setCurrentStep] = useState<Step>('basics');
    const [saving, setSaving] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [time, setTime] = useState('10:00');
    const [location, setLocation] = useState('');
    const [duration, setDuration] = useState(60);

    // Audio state
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioFileName, setAudioFileName] = useState('');
    const [transcript, setTranscript] = useState('');

    // Dynamic lists
    const [attendees, setAttendees] = useState<Attendee[]>([]);
    const [topics, setTopics] = useState<Topic[]>([]);
    const [agreements, setAgreements] = useState<Agreement[]>([]);
    const [nextSteps, setNextSteps] = useState<NextStep[]>([]);

    if (!selectedTenant) return null;

    const stepIndex = STEPS.findIndex(s => s.key === currentStep);

    // ─── Attendee Functions ────────────────────────────────
    const addAttendee = () => {
        setAttendees(prev => [...prev, {
            id: `att-${Date.now()}`,
            name: '',
            email: '',
            role: '',
            attended: true,
        }]);
    };

    const updateAttendee = (id: string, field: keyof Attendee, value: any) => {
        setAttendees(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));
    };

    const removeAttendee = (id: string) => {
        setAttendees(prev => prev.filter(a => a.id !== id));
    };

    // ─── Topic Functions ───────────────────────────────────
    const addTopic = () => {
        setTopics(prev => [...prev, {
            id: `topic-${Date.now()}`,
            title: '',
            description: '',
            category: ComplianceCategory.LABORAL,
        }]);
    };

    const updateTopic = (id: string, field: keyof Topic, value: any) => {
        setTopics(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
    };

    const removeTopic = (id: string) => {
        setTopics(prev => prev.filter(t => t.id !== id));
    };

    // ─── Agreement Functions ───────────────────────────────
    const addAgreement = () => {
        setAgreements(prev => [...prev, {
            id: `agr-${Date.now()}`,
            description: '',
            priority: Priority.MEDIUM,
        }]);
    };

    const updateAgreement = (id: string, field: keyof Agreement, value: any) => {
        setAgreements(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));
    };

    const removeAgreement = (id: string) => {
        setAgreements(prev => prev.filter(a => a.id !== id));
    };

    // ─── Next Step Functions ───────────────────────────────
    const addNextStep = () => {
        setNextSteps(prev => [...prev, {
            id: `step-${Date.now()}`,
            description: '',
            responsible: '',
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks
            status: TaskStatus.PENDING,
        }]);
    };

    const updateNextStep = (id: string, field: keyof NextStep, value: any) => {
        setNextSteps(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
    };

    const removeNextStep = (id: string) => {
        setNextSteps(prev => prev.filter(s => s.id !== id));
    };

    // ─── Audio Handlers ────────────────────────────────────
    const handleAudioCaptured = (blob: Blob, fileName: string) => {
        setAudioBlob(blob);
        setAudioFileName(fileName);
    };

    const handleTranscriptUpdate = (text: string) => {
        setTranscript(text);
    };

    // ─── Save ──────────────────────────────────────────────
    const handleSave = async () => {
        setSaving(true);
        try {
            // For now, save to local state / demo
            // TODO: Save to Firestore + upload audio to Firebase Storage
            const meetingData = {
                tenantId: selectedTenant.id,
                title,
                date: new Date(date),
                time,
                location,
                duration,
                attendees,
                topics,
                agreements,
                nextSteps,
                transcript,
                hasAudio: !!audioBlob,
                hasTranscript: !!transcript,
                status: new Date(date) > new Date() ? MeetingStatus.SCHEDULED : MeetingStatus.COMPLETED,
                createdAt: new Date(),
            };

            console.log('Meeting saved:', meetingData);

            // Simulate save delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            router.push('/dashboard/bitacora');
        } catch (error) {
            console.error('Error saving meeting:', error);
        } finally {
            setSaving(false);
        }
    };

    // ─── Category Labels ───────────────────────────────────
    const getCategoryLabel = (cat: ComplianceCategory) => {
        const labels: Record<ComplianceCategory, string> = {
            [ComplianceCategory.PENAL]: 'Penal',
            [ComplianceCategory.LABORAL]: 'Laboral',
            [ComplianceCategory.MEDIOAMBIENTAL]: 'Medioambiental',
            [ComplianceCategory.SEGURIDAD]: 'Seguridad',
        };
        return labels[cat];
    };

    const getPriorityLabel = (p: Priority) => {
        const labels: Record<Priority, string> = {
            [Priority.HIGH]: 'Alta',
            [Priority.MEDIUM]: 'Media',
            [Priority.LOW]: 'Baja',
        };
        return labels[p];
    };

    const getPriorityColor = (p: Priority) => {
        const colors: Record<Priority, string> = {
            [Priority.HIGH]: 'bg-red-100 text-red-700',
            [Priority.MEDIUM]: 'bg-amber-100 text-amber-700',
            [Priority.LOW]: 'bg-green-100 text-green-700',
        };
        return colors[p];
    };

    // ═════════════════════════════════════════════════════════
    // RENDER
    // ═════════════════════════════════════════════════════════

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard/bitacora"
                    className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 
                             hover:bg-slate-50 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Nueva Reunión</h1>
                    <p className="text-sm text-slate-500">{selectedTenant.name}</p>
                </div>
            </div>

            {/* Step Indicator */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                    {STEPS.map((step, i) => {
                        const Icon = step.icon;
                        const isActive = step.key === currentStep;
                        const isCompleted = i < stepIndex;
                        return (
                            <button
                                key={step.key}
                                onClick={() => setCurrentStep(step.key)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${isActive
                                        ? 'bg-primary-100 text-primary-700'
                                        : isCompleted
                                            ? 'text-emerald-600'
                                            : 'text-slate-400 hover:text-slate-600'
                                    }`}
                            >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isActive
                                        ? 'bg-primary-600 text-white'
                                        : isCompleted
                                            ? 'bg-emerald-100 text-emerald-600'
                                            : 'bg-slate-100 text-slate-400'
                                    }`}>
                                    {isCompleted ? (
                                        <CheckCircle2 className="w-4 h-4" />
                                    ) : (
                                        <Icon className="w-4 h-4" />
                                    )}
                                </div>
                                <span className="hidden sm:block">{step.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Step Content */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm">
                {/* ── STEP 1: BASICS ── */}
                {currentStep === 'basics' && (
                    <div className="p-6 space-y-5">
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-orange-600" />
                            Datos de la Reunión
                        </h2>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Título *</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Ej: Reunión Quincenal Comité de Cumplimiento"
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm
                                         focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha *</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm
                                             focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Hora *</label>
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm
                                             focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Duración</label>
                                <select
                                    value={duration}
                                    onChange={(e) => setDuration(Number(e.target.value))}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm
                                             focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                >
                                    <option value={30}>30 min</option>
                                    <option value={45}>45 min</option>
                                    <option value={60}>1 hora</option>
                                    <option value={90}>1.5 horas</option>
                                    <option value={120}>2 horas</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Lugar</label>
                            <input
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="Ej: Sala de Directorio, Piso 5"
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm
                                         focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                            />
                        </div>
                    </div>
                )}

                {/* ── STEP 2: AUDIO ── */}
                {currentStep === 'audio' && (
                    <div className="p-6 space-y-5">
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Mic className="w-5 h-5 text-red-600" />
                            Grabación de Audio
                        </h2>
                        <p className="text-sm text-slate-500">
                            Graba la reunión para generar la transcripción automática, o sube un audio existente.
                            Este paso es opcional.
                        </p>

                        <AudioRecorder
                            onAudioCaptured={handleAudioCaptured}
                            onTranscriptUpdate={handleTranscriptUpdate}
                        />

                        {transcript && (
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                                <p className="text-sm font-medium text-slate-700 mb-2">
                                    💡 La transcripción se usará como base para los temas y acuerdos
                                </p>
                                <p className="text-xs text-slate-500">
                                    Puedes editar los temas y acuerdos manualmente en los siguientes pasos.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* ── STEP 3: ATTENDEES ── */}
                {currentStep === 'attendees' && (
                    <div className="p-6 space-y-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Users className="w-5 h-5 text-blue-600" />
                                Asistentes ({attendees.length})
                            </h2>
                            <button
                                onClick={addAttendee}
                                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 
                                         bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                Agregar
                            </button>
                        </div>

                        {attendees.length === 0 ? (
                            <div className="text-center py-8">
                                <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                                <p className="text-slate-500 text-sm mb-3">No hay asistentes registrados</p>
                                <button
                                    onClick={addAttendee}
                                    className="text-primary-600 text-sm font-medium hover:underline"
                                >
                                    + Agregar primer asistente
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {attendees.map((att, i) => (
                                    <div key={att.id} className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
                                        <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <input
                                                type="text"
                                                placeholder="Nombre completo"
                                                value={att.name}
                                                onChange={(e) => updateAttendee(att.id, 'name', e.target.value)}
                                                className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500"
                                            />
                                            <input
                                                type="email"
                                                placeholder="Email"
                                                value={att.email}
                                                onChange={(e) => updateAttendee(att.id, 'email', e.target.value)}
                                                className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Cargo / Rol"
                                                value={att.role}
                                                onChange={(e) => updateAttendee(att.id, 'role', e.target.value)}
                                                className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500"
                                            />
                                        </div>
                                        <label className="flex items-center gap-1.5 text-xs text-slate-500 flex-shrink-0 pt-2">
                                            <input
                                                type="checkbox"
                                                checked={att.attended}
                                                onChange={(e) => updateAttendee(att.id, 'attended', e.target.checked)}
                                                className="rounded"
                                            />
                                            Asistió
                                        </label>
                                        <button
                                            onClick={() => removeAttendee(att.id)}
                                            className="w-8 h-8 text-slate-400 hover:text-red-600 hover:bg-red-50 
                                                     rounded-lg flex items-center justify-center transition-colors flex-shrink-0"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ── STEP 4: TOPICS ── */}
                {currentStep === 'topics' && (
                    <div className="p-6 space-y-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-green-600" />
                                Temas Tratados ({topics.length})
                            </h2>
                            <button
                                onClick={addTopic}
                                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 
                                         bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                Agregar
                            </button>
                        </div>

                        {/* Show transcript suggestion */}
                        {transcript && topics.length === 0 && (
                            <div className="bg-purple-50 border border-purple-200/60 rounded-xl p-4">
                                <p className="text-sm font-medium text-purple-800 mb-1">📝 Transcripción disponible</p>
                                <p className="text-xs text-purple-600 mb-3">
                                    Puedes usar la transcripción como referencia para los temas discutidos.
                                </p>
                                <div className="bg-white rounded-lg p-3 text-xs text-slate-600 max-h-24 overflow-y-auto">
                                    {transcript.slice(0, 300)}...
                                </div>
                            </div>
                        )}

                        {topics.length === 0 ? (
                            <div className="text-center py-8">
                                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                                <p className="text-slate-500 text-sm mb-3">No hay temas registrados</p>
                                <button
                                    onClick={addTopic}
                                    className="text-primary-600 text-sm font-medium hover:underline"
                                >
                                    + Agregar primer tema
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {topics.map((topic, i) => (
                                    <div key={topic.id} className="p-4 bg-slate-50 rounded-xl space-y-3">
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                                {i + 1}
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <input
                                                    type="text"
                                                    placeholder="Título del tema"
                                                    value={topic.title}
                                                    onChange={(e) => updateTopic(topic.id, 'title', e.target.value)}
                                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 font-medium"
                                                />
                                                <textarea
                                                    placeholder="Descripción o notas..."
                                                    value={topic.description}
                                                    onChange={(e) => updateTopic(topic.id, 'description', e.target.value)}
                                                    rows={2}
                                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 resize-none"
                                                />
                                                <select
                                                    value={topic.category}
                                                    onChange={(e) => updateTopic(topic.id, 'category', e.target.value)}
                                                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500"
                                                >
                                                    {Object.values(ComplianceCategory).map(cat => (
                                                        <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <button
                                                onClick={() => removeTopic(topic.id)}
                                                className="w-8 h-8 text-slate-400 hover:text-red-600 hover:bg-red-50 
                                                         rounded-lg flex items-center justify-center transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ── STEP 5: AGREEMENTS & NEXT STEPS ── */}
                {currentStep === 'agreements' && (
                    <div className="p-6 space-y-8">
                        {/* Agreements */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                    Acuerdos ({agreements.length})
                                </h2>
                                <button
                                    onClick={addAgreement}
                                    className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 
                                             bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    Agregar
                                </button>
                            </div>

                            {agreements.length > 0 && (
                                <div className="space-y-3">
                                    {agreements.map((agr, i) => (
                                        <div key={agr.id} className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
                                            <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                                {i + 1}
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <textarea
                                                    placeholder="Descripción del acuerdo..."
                                                    value={agr.description}
                                                    onChange={(e) => updateAgreement(agr.id, 'description', e.target.value)}
                                                    rows={2}
                                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 resize-none"
                                                />
                                                <select
                                                    value={agr.priority}
                                                    onChange={(e) => updateAgreement(agr.id, 'priority', e.target.value as Priority)}
                                                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500"
                                                >
                                                    {Object.values(Priority).map(p => (
                                                        <option key={p} value={p}>{getPriorityLabel(p)}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <button
                                                onClick={() => removeAgreement(agr.id)}
                                                className="w-8 h-8 text-slate-400 hover:text-red-600 hover:bg-red-50 
                                                         rounded-lg flex items-center justify-center transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <hr className="border-slate-200" />

                        {/* Next Steps / Tasks */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <ListTodo className="w-5 h-5 text-purple-600" />
                                    Compromisos / Tareas ({nextSteps.length})
                                </h2>
                                <button
                                    onClick={addNextStep}
                                    className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 
                                             bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    Agregar
                                </button>
                            </div>

                            {nextSteps.length > 0 && (
                                <div className="space-y-3">
                                    {nextSteps.map((step, i) => (
                                        <div key={step.id} className="p-4 bg-slate-50 rounded-xl space-y-3">
                                            <div className="flex items-start gap-3">
                                                <div className="w-8 h-8 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                                    {i + 1}
                                                </div>
                                                <div className="flex-1 space-y-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Descripción del compromiso"
                                                        value={step.description}
                                                        onChange={(e) => updateNextStep(step.id, 'description', e.target.value)}
                                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500"
                                                    />
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        <input
                                                            type="text"
                                                            placeholder="Responsable"
                                                            value={step.responsible}
                                                            onChange={(e) => updateNextStep(step.id, 'responsible', e.target.value)}
                                                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500"
                                                        />
                                                        <input
                                                            type="date"
                                                            value={step.dueDate instanceof Date ? step.dueDate.toISOString().slice(0, 10) : ''}
                                                            onChange={(e) => updateNextStep(step.id, 'dueDate', new Date(e.target.value))}
                                                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500"
                                                        />
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => removeNextStep(step.id)}
                                                    className="w-8 h-8 text-slate-400 hover:text-red-600 hover:bg-red-50 
                                                             rounded-lg flex items-center justify-center transition-colors"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ── STEP 6: REVIEW ── */}
                {currentStep === 'review' && (
                    <div className="p-6 space-y-6">
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <ListTodo className="w-5 h-5 text-primary-600" />
                            Resumen de la Reunión
                        </h2>

                        {/* Basic Info */}
                        <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                            <h3 className="font-bold text-slate-900 text-lg">{title || 'Sin título'}</h3>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                                <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {date}</span>
                                <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {time}</span>
                                <span className="flex items-center gap-1"><Timer className="w-4 h-4" /> {duration} min</span>
                                {location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {location}</span>}
                            </div>
                        </div>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="bg-blue-50 rounded-xl p-3 text-center">
                                <p className="text-2xl font-bold text-blue-700">{attendees.length}</p>
                                <p className="text-xs text-blue-600">Asistentes</p>
                            </div>
                            <div className="bg-green-50 rounded-xl p-3 text-center">
                                <p className="text-2xl font-bold text-green-700">{topics.length}</p>
                                <p className="text-xs text-green-600">Temas</p>
                            </div>
                            <div className="bg-emerald-50 rounded-xl p-3 text-center">
                                <p className="text-2xl font-bold text-emerald-700">{agreements.length}</p>
                                <p className="text-xs text-emerald-600">Acuerdos</p>
                            </div>
                            <div className="bg-purple-50 rounded-xl p-3 text-center">
                                <p className="text-2xl font-bold text-purple-700">{nextSteps.length}</p>
                                <p className="text-xs text-purple-600">Compromisos</p>
                            </div>
                        </div>

                        {/* Audio Info */}
                        {audioBlob && (
                            <div className="flex items-center gap-3 bg-purple-50 border border-purple-200/60 rounded-xl p-3">
                                <Mic className="w-5 h-5 text-purple-600" />
                                <div>
                                    <p className="text-sm font-medium text-purple-800">Audio grabado</p>
                                    <p className="text-xs text-purple-600">{audioFileName}</p>
                                </div>
                                {transcript && (
                                    <span className="ml-auto text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                                        + Transcripción
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Attendees List */}
                        {attendees.length > 0 && (
                            <div>
                                <h4 className="text-sm font-semibold text-slate-700 mb-2">Asistentes</h4>
                                <div className="flex flex-wrap gap-2">
                                    {attendees.map(a => (
                                        <span key={a.id} className={`px-3 py-1 rounded-full text-xs font-medium ${a.attended ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500 line-through'
                                            }`}>
                                            {a.name || 'Sin nombre'} {a.role && `(${a.role})`}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Agreements Summary */}
                        {agreements.length > 0 && (
                            <div>
                                <h4 className="text-sm font-semibold text-slate-700 mb-2">Acuerdos</h4>
                                <ul className="space-y-1">
                                    {agreements.map((a, i) => (
                                        <li key={a.id} className="flex items-start gap-2 text-sm">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                                            <span>{a.description || 'Sin descripción'}</span>
                                            <span className={`ml-auto px-2 py-0.5 rounded-full text-xs ${getPriorityColor(a.priority)}`}>
                                                {getPriorityLabel(a.priority)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between">
                <button
                    onClick={() => {
                        const prev = STEPS[stepIndex - 1];
                        if (prev) setCurrentStep(prev.key);
                    }}
                    disabled={stepIndex === 0}
                    className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 
                             rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    ← Anterior
                </button>

                <div className="text-sm text-slate-400">
                    Paso {stepIndex + 1} de {STEPS.length}
                </div>

                {currentStep === 'review' ? (
                    <button
                        onClick={handleSave}
                        disabled={saving || !title}
                        className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 
                                 text-white rounded-xl font-medium shadow-lg shadow-emerald-500/25 
                                 hover:shadow-xl hover:scale-[1.02] transition-all
                                 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                        {saving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Save className="w-4 h-4" />
                        )}
                        <span>{saving ? 'Guardando...' : 'Guardar Reunión'}</span>
                    </button>
                ) : (
                    <button
                        onClick={() => {
                            const next = STEPS[stepIndex + 1];
                            if (next) setCurrentStep(next.key);
                        }}
                        className="px-5 py-2.5 text-sm font-medium text-white bg-primary-600 
                                 rounded-xl hover:bg-primary-700 transition-colors"
                    >
                        Siguiente →
                    </button>
                )}
            </div>
        </div>
    );
}
