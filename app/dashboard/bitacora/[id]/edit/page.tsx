'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import {
    ArrowLeft,
    Save,
    Loader2,
    Users,
    FileText,
    CheckCircle2,
    ListTodo,
    Plus,
    X,
    Calendar,
    AlertTriangle,
} from 'lucide-react';
import { Attendee, Topic, Agreement, NextStep, MeetingStatus, TaskStatus, Priority, ComplianceCategory, Meeting } from '@/types';
import Link from 'next/link';

// Simple edit page — loads demo data and allows editing
// In production this would load from Firestore

export default function EditMeetingPage() {
    const params = useParams();
    const router = useRouter();
    const { selectedTenant } = useTenant();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [location, setLocation] = useState('');
    const [duration, setDuration] = useState(60);
    const [status, setStatus] = useState<MeetingStatus>(MeetingStatus.SCHEDULED);
    const [attendees, setAttendees] = useState<Attendee[]>([]);
    const [topics, setTopics] = useState<Topic[]>([]);
    const [agreements, setAgreements] = useState<Agreement[]>([]);
    const [nextSteps, setNextSteps] = useState<NextStep[]>([]);

    const meetingId = params.id as string;

    useEffect(() => {
        // Demo: Load meeting data
        if (meetingId === 'meet-001') {
            setTitle('Reunión Quincenal Comité de Cumplimiento');
            setDate('2026-02-14');
            setTime('10:00');
            setLocation('Sala de Directorio, Piso 5');
            setDuration(75);
            setStatus(MeetingStatus.COMPLETED);
            setAttendees([
                { id: 'a1', name: 'Romina Ulloa', email: 'romina@mineralosandes.cl', role: 'Encargada de Cumplimiento', attended: true },
                { id: 'a2', name: 'Carlos Méndez', email: 'cmendez@mineralosandes.cl', role: 'Gerente General', attended: true },
                { id: 'a3', name: 'Patricia Lagos', email: 'plagos@mineralosandes.cl', role: 'Jefa RRHH', attended: true },
            ]);
            setTopics([
                { id: 't1', title: 'Revisión estado Plan de Prevención Delictiva', description: 'Análisis del avance.', category: ComplianceCategory.PENAL },
                { id: 't2', title: 'Capacitaciones pendientes Q1 2026', description: 'Se identificaron 3 capacitaciones pendientes.', category: ComplianceCategory.LABORAL },
            ]);
            setAgreements([
                { id: 'ag1', description: 'Implementar canal de denuncias anónimo digital antes del 15 de marzo', priority: Priority.HIGH },
            ]);
            setNextSteps([
                { id: 'ns1', description: 'Evaluar plataformas de canal de denuncias', responsible: 'Andrea Muñoz', dueDate: new Date('2026-02-28'), status: TaskStatus.IN_PROGRESS },
            ]);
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

    // Helpers
    const addAttendee = () => setAttendees(prev => [...prev, { id: `att-${Date.now()}`, name: '', email: '', role: '', attended: true }]);
    const removeAttendee = (id: string) => setAttendees(prev => prev.filter(a => a.id !== id));
    const updateAttendee = (id: string, field: keyof Attendee, value: any) => setAttendees(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));

    const addTopic = () => setTopics(prev => [...prev, { id: `t-${Date.now()}`, title: '', description: '', category: ComplianceCategory.LABORAL }]);
    const removeTopic = (id: string) => setTopics(prev => prev.filter(t => t.id !== id));
    const updateTopic = (id: string, field: keyof Topic, value: any) => setTopics(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));

    const addAgreement = () => setAgreements(prev => [...prev, { id: `ag-${Date.now()}`, description: '', priority: Priority.MEDIUM }]);
    const removeAgreement = (id: string) => setAgreements(prev => prev.filter(a => a.id !== id));
    const updateAgreement = (id: string, field: keyof Agreement, value: any) => setAgreements(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));

    const addNextStep = () => setNextSteps(prev => [...prev, { id: `ns-${Date.now()}`, description: '', responsible: '', dueDate: new Date(), status: TaskStatus.PENDING }]);
    const removeNextStep = (id: string) => setNextSteps(prev => prev.filter(s => s.id !== id));
    const updateNextStep = (id: string, field: keyof NextStep, value: any) => setNextSteps(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));

    const handleSave = async () => {
        setSaving(true);
        try {
            // TODO: Save to Firestore
            console.log('Saving:', { title, date, time, location, duration, status, attendees, topics, agreements, nextSteps });
            await new Promise(r => setTimeout(r, 1000));
            router.push(`/dashboard/bitacora/${meetingId}`);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setSaving(false);
        }
    };

    const getCategoryLabel = (cat: ComplianceCategory) => {
        const labels: Record<ComplianceCategory, string> = {
            [ComplianceCategory.PENAL]: 'Penal',
            [ComplianceCategory.LABORAL]: 'Laboral',
            [ComplianceCategory.MEDIOAMBIENTAL]: 'Medioambiental',
            [ComplianceCategory.SEGURIDAD]: 'Seguridad',
        };
        return labels[cat];
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        href={`/dashboard/bitacora/${meetingId}`}
                        className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 
                                 hover:bg-slate-50 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Editar Reunión</h1>
                        <p className="text-sm text-slate-500">{selectedTenant.name}</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 
                             text-white rounded-xl font-medium shadow-lg shadow-emerald-500/25 
                             hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50"
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{saving ? 'Guardando...' : 'Guardar'}</span>
                </button>
            </div>

            {/* Basic Info */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-orange-600" />
                    Datos Básicos
                </h2>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Título</label>
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary-500" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)}
                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Hora</label>
                        <input type="time" value={time} onChange={e => setTime(e.target.value)}
                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Duración</label>
                        <select value={duration} onChange={e => setDuration(Number(e.target.value))}
                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary-500">
                            <option value={30}>30 min</option>
                            <option value={45}>45 min</option>
                            <option value={60}>1 hora</option>
                            <option value={75}>1h 15m</option>
                            <option value={90}>1.5 horas</option>
                            <option value={120}>2 horas</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado</label>
                        <select value={status} onChange={e => setStatus(e.target.value as MeetingStatus)}
                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary-500">
                            <option value={MeetingStatus.SCHEDULED}>Programada</option>
                            <option value={MeetingStatus.COMPLETED}>Completada</option>
                            <option value={MeetingStatus.CANCELLED}>Cancelada</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Lugar</label>
                    <input type="text" value={location} onChange={e => setLocation(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary-500" />
                </div>
            </div>

            {/* Attendees */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        Asistentes ({attendees.length})
                    </h2>
                    <button onClick={addAttendee}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors">
                        <Plus className="w-4 h-4" /> Agregar
                    </button>
                </div>
                <div className="space-y-2">
                    {attendees.map((att, i) => (
                        <div key={att.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                            <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
                            <input type="text" placeholder="Nombre" value={att.name} onChange={e => updateAttendee(att.id, 'name', e.target.value)}
                                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 min-w-0" />
                            <input type="text" placeholder="Cargo" value={att.role} onChange={e => updateAttendee(att.id, 'role', e.target.value)}
                                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 min-w-0 hidden sm:block" />
                            <label className="flex items-center gap-1 text-xs text-slate-500 flex-shrink-0">
                                <input type="checkbox" checked={att.attended} onChange={e => updateAttendee(att.id, 'attended', e.target.checked)} className="rounded" />
                                Asistió
                            </label>
                            <button onClick={() => removeAttendee(att.id)}
                                className="w-7 h-7 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center transition-colors flex-shrink-0">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Topics */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-green-600" />
                        Temas ({topics.length})
                    </h2>
                    <button onClick={addTopic}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors">
                        <Plus className="w-4 h-4" /> Agregar
                    </button>
                </div>
                <div className="space-y-3">
                    {topics.map((topic, i) => (
                        <div key={topic.id} className="p-4 bg-slate-50 rounded-xl space-y-2">
                            <div className="flex items-start gap-3">
                                <div className="w-7 h-7 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
                                <div className="flex-1 space-y-2">
                                    <input type="text" placeholder="Título" value={topic.title} onChange={e => updateTopic(topic.id, 'title', e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 font-medium" />
                                    <textarea placeholder="Descripción..." value={topic.description} onChange={e => updateTopic(topic.id, 'description', e.target.value)} rows={2}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 resize-none" />
                                    <select value={topic.category} onChange={e => updateTopic(topic.id, 'category', e.target.value)}
                                        className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500">
                                        {Object.values(ComplianceCategory).map(cat => (
                                            <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                                        ))}
                                    </select>
                                </div>
                                <button onClick={() => removeTopic(topic.id)}
                                    className="w-7 h-7 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Agreements */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        Acuerdos ({agreements.length})
                    </h2>
                    <button onClick={addAgreement}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors">
                        <Plus className="w-4 h-4" /> Agregar
                    </button>
                </div>
                <div className="space-y-2">
                    {agreements.map((agr, i) => (
                        <div key={agr.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                            <div className="w-7 h-7 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
                            <textarea placeholder="Descripción del acuerdo" value={agr.description} onChange={e => updateAgreement(agr.id, 'description', e.target.value)} rows={2}
                                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 resize-none" />
                            <select value={agr.priority} onChange={e => updateAgreement(agr.id, 'priority', e.target.value as Priority)}
                                className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 flex-shrink-0">
                                <option value={Priority.HIGH}>Alta</option>
                                <option value={Priority.MEDIUM}>Media</option>
                                <option value={Priority.LOW}>Baja</option>
                            </select>
                            <button onClick={() => removeAgreement(agr.id)}
                                className="w-7 h-7 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center transition-colors flex-shrink-0">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Next Steps */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <ListTodo className="w-5 h-5 text-purple-600" />
                        Compromisos ({nextSteps.length})
                    </h2>
                    <button onClick={addNextStep}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors">
                        <Plus className="w-4 h-4" /> Agregar
                    </button>
                </div>
                <div className="space-y-3">
                    {nextSteps.map((step, i) => (
                        <div key={step.id} className="p-4 bg-slate-50 rounded-xl space-y-2">
                            <div className="flex items-start gap-3">
                                <div className="w-7 h-7 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
                                <div className="flex-1 space-y-2">
                                    <input type="text" placeholder="Descripción" value={step.description} onChange={e => updateNextStep(step.id, 'description', e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500" />
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        <input type="text" placeholder="Responsable" value={step.responsible} onChange={e => updateNextStep(step.id, 'responsible', e.target.value)}
                                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500" />
                                        <input type="date" value={step.dueDate instanceof Date ? step.dueDate.toISOString().slice(0, 10) : ''}
                                            onChange={e => updateNextStep(step.id, 'dueDate', new Date(e.target.value))}
                                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500" />
                                        <select value={step.status} onChange={e => updateNextStep(step.id, 'status', e.target.value as TaskStatus)}
                                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500">
                                            <option value={TaskStatus.PENDING}>Pendiente</option>
                                            <option value={TaskStatus.IN_PROGRESS}>En Progreso</option>
                                            <option value={TaskStatus.COMPLETED}>Completada</option>
                                        </select>
                                    </div>
                                </div>
                                <button onClick={() => removeNextStep(step.id)}
                                    className="w-7 h-7 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom Save */}
            <div className="flex items-center justify-between pt-2 pb-8">
                <Link href={`/dashboard/bitacora/${meetingId}`}
                    className="text-sm text-slate-500 hover:text-slate-700 font-medium">
                    ← Cancelar
                </Link>
                <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 
                             text-white rounded-xl font-medium shadow-lg shadow-emerald-500/25 
                             hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
                </button>
            </div>
        </div>
    );
}
