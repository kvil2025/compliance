'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Calendar,
    Clock,
    MapPin,
    Users,
    FileText,
    CheckCircle2,
    Plus,
    X,
    Save
} from 'lucide-react';
import { doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Meeting, MeetingStatus, TaskStatus, Priority, ComplianceCategory } from '@/types';
import Link from 'next/link';

export default function EditMeetingPage() {
    const params = useParams();
    const router = useRouter();
    const { userProfile } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form states
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [location, setLocation] = useState('');
    const [duration, setDuration] = useState(60);
    const [status, setStatus] = useState<MeetingStatus>(MeetingStatus.SCHEDULED);

    // Attendees
    const [attendees, setAttendees] = useState<any[]>([]);
    const [newAttendee, setNewAttendee] = useState({ name: '', email: '', role: '' });

    // Topics
    const [topics, setTopics] = useState<any[]>([]);
    const [newTopic, setNewTopic] = useState({ title: '', description: '', category: '' });

    // Agreements
    const [agreements, setAgreements] = useState<any[]>([]);
    const [newAgreement, setNewAgreement] = useState({ description: '', priority: Priority.MEDIUM });

    // Next Steps
    const [nextSteps, setNextSteps] = useState<any[]>([]);
    const [newNextStep, setNewNextStep] = useState({ description: '', responsible: '', responsibleEmail: '', dueDate: '' });

    useEffect(() => {
        const fetchMeeting = async () => {
            if (!params.id || typeof params.id !== 'string') {
                setLoading(false);
                return;
            }

            try {
                const docRef = doc(db, 'bitacora_meetings', params.id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();

                    // Set basic info
                    setTitle(data.title || '');
                    setDate(data.date?.toDate().toISOString().split('T')[0] || '');
                    setTime(data.time || '');
                    setLocation(data.location || '');
                    setDuration(data.duration || 60);
                    setStatus(data.status || MeetingStatus.SCHEDULED);

                    // Set arrays
                    setAttendees(data.attendees || []);
                    setTopics(data.topics || []);
                    setAgreements(data.agreements || []);
                    setNextSteps(data.nextSteps?.map((step: any) => ({
                        ...step,
                        dueDate: step.dueDate?.toDate ? step.dueDate.toDate().toISOString().split('T')[0] : step.dueDate
                    })) || []);
                }
            } catch (error) {
                console.error('Error fetching meeting:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMeeting();
    }, [params.id]);

    const handleSave = async () => {
        if (!params.id || typeof params.id !== 'string') return;
        if (!title || !date || !time || !location) {
            alert('Por favor completa todos los campos obligatorios');
            return;
        }

        setSaving(true);
        try {
            const docRef = doc(db, 'bitacora_meetings', params.id);

            await updateDoc(docRef, {
                title,
                date: Timestamp.fromDate(new Date(date)),
                time,
                location,
                duration,
                status,
                attendees,
                topics,
                agreements,
                nextSteps: nextSteps.map(step => ({
                    ...step,
                    dueDate: Timestamp.fromDate(new Date(step.dueDate)),
                    status: step.status || TaskStatus.PENDING
                })),
                updatedAt: Timestamp.now()
            });

            router.push(`/dashboard/bitacora/${params.id}`);
        } catch (error) {
            console.error('Error updating meeting:', error);
            alert('Error al actualizar la reunión');
        } finally {
            setSaving(false);
        }
    };

    // Attendee functions
    const addAttendee = () => {
        if (!newAttendee.name) return;
        setAttendees([...attendees, { ...newAttendee, id: Date.now().toString(), attended: false }]);
        setNewAttendee({ name: '', email: '', role: '' });
    };

    const removeAttendee = (id: string) => {
        setAttendees(attendees.filter(a => a.id !== id));
    };

    // Topic functions
    const addTopic = () => {
        if (!newTopic.title) return;
        setTopics([...topics, { ...newTopic, id: Date.now().toString() }]);
        setNewTopic({ title: '', description: '', category: '' });
    };

    const removeTopic = (id: string) => {
        setTopics(topics.filter(t => t.id !== id));
    };

    // Agreement functions
    const addAgreement = () => {
        if (!newAgreement.description) return;
        setAgreements([...agreements, { ...newAgreement, id: Date.now().toString() }]);
        setNewAgreement({ description: '', priority: Priority.MEDIUM });
    };

    const removeAgreement = (id: string) => {
        setAgreements(agreements.filter(a => a.id !== id));
    };

    // Next Step functions
    const addNextStep = () => {
        if (!newNextStep.description || !newNextStep.responsible || !newNextStep.dueDate) return;
        setNextSteps([...nextSteps, { ...newNextStep, id: Date.now().toString(), status: TaskStatus.PENDING }]);
        setNewNextStep({ description: '', responsible: '', responsibleEmail: '', dueDate: '' });
    };

    const removeNextStep = (id: string) => {
        setNextSteps(nextSteps.filter(n => n.id !== id));
    };

    if (loading) {
        return (
            <ProtectedRoute>
                <DashboardLayout>
                    <div className="flex items-center justify-center min-h-[60vh]">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900 mx-auto mb-4"></div>
                            <p className="text-slate-600">Cargando reunión...</p>
                        </div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-6">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between"
                    >
                        <div className="flex items-center gap-4">
                            <Link
                                href={`/dashboard/bitacora/${params.id}`}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="w-6 h-6 text-slate-600" />
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900">Editar Reunión</h1>
                                <p className="text-slate-600">Modifica los detalles de la reunión</p>
                            </div>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save className="w-5 h-5" />
                            <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
                        </button>
                    </motion.div>

                    {/* Basic Information */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-xl font-bold text-slate-900 mb-6">Información Básica</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Título de la Reunión *
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="input-field"
                                    placeholder="Ej: Reunión Mensual de Cumplimiento"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Fecha *
                                </label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Hora *
                                </label>
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Ubicación *
                                </label>
                                <input
                                    type="text"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    className="input-field"
                                    placeholder="Ej: Sala de Reuniones, Oficina Principal"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Duración (minutos)
                                </label>
                                <input
                                    type="number"
                                    value={duration}
                                    onChange={(e) => setDuration(parseInt(e.target.value))}
                                    className="input-field"
                                    min="15"
                                    step="15"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Estado
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as MeetingStatus)}
                                    className="input-field"
                                >
                                    <option value={MeetingStatus.SCHEDULED}>Programada</option>
                                    <option value={MeetingStatus.COMPLETED}>Completada</option>
                                    <option value={MeetingStatus.CANCELLED}>Cancelada</option>
                                </select>
                            </div>
                        </div>
                    </motion.div>

                    {/* Attendees */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-xl font-bold text-slate-900 mb-6">
                            <Users className="w-6 h-6 inline mr-2" />
                            Asistentes ({attendees.length})
                        </h2>

                        {/* Add Attendee Form */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <input
                                type="text"
                                value={newAttendee.name}
                                onChange={(e) => setNewAttendee({ ...newAttendee, name: e.target.value })}
                                placeholder="Nombre completo"
                                className="input-field"
                            />
                            <input
                                type="email"
                                value={newAttendee.email}
                                onChange={(e) => setNewAttendee({ ...newAttendee, email: e.target.value })}
                                placeholder="Email (opcional)"
                                className="input-field"
                            />
                            <input
                                type="text"
                                value={newAttendee.role}
                                onChange={(e) => setNewAttendee({ ...newAttendee, role: e.target.value })}
                                placeholder="Cargo/Rol"
                                className="input-field"
                            />
                            <button
                                onClick={addAttendee}
                                className="btn-secondary inline-flex items-center justify-center gap-2"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Agregar</span>
                            </button>
                        </div>

                        {/* Attendees List */}
                        {attendees.length > 0 && (
                            <div className="space-y-2">
                                {attendees.map((attendee) => (
                                    <div
                                        key={attendee.id}
                                        className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
                                    >
                                        <div className="flex-1">
                                            <p className="font-medium text-slate-900">{attendee.name}</p>
                                            <div className="flex items-center gap-4 text-sm text-slate-600">
                                                {attendee.email && <span>{attendee.email}</span>}
                                                {attendee.role && <span>• {attendee.role}</span>}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeAttendee(attendee.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* Topics */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-xl font-bold text-slate-900 mb-6">
                            <FileText className="w-6 h-6 inline mr-2" />
                            Temas Tratados ({topics.length})
                        </h2>

                        {/* Add Topic Form */}
                        <div className="space-y-4 mb-6">
                            <input
                                type="text"
                                value={newTopic.title}
                                onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                                placeholder="Título del tema"
                                className="input-field"
                            />
                            <textarea
                                value={newTopic.description}
                                onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })}
                                placeholder="Descripción del tema"
                                rows={3}
                                className="input-field"
                            />
                            <div className="flex gap-4">
                                <select
                                    value={newTopic.category}
                                    onChange={(e) => setNewTopic({ ...newTopic, category: e.target.value })}
                                    className="flex-1 input-field"
                                >
                                    <option value="">Categoría (opcional)</option>
                                    <option value={ComplianceCategory.PENAL}>Cumplimiento Penal</option>
                                    <option value={ComplianceCategory.LABORAL}>Cumplimiento Laboral</option>
                                    <option value={ComplianceCategory.MEDIOAMBIENTAL}>Cumplimiento Ambiental</option>
                                    <option value={ComplianceCategory.SEGURIDAD}>Seguridad y Salud Ocupacional</option>
                                </select>
                                <button
                                    onClick={addTopic}
                                    className="btn-secondary inline-flex items-center gap-2"
                                >
                                    <Plus className="w-5 h-5" />
                                    <span>Agregar Tema</span>
                                </button>
                            </div>
                        </div>

                        {/* Topics List */}
                        {topics.length > 0 && (
                            <div className="space-y-3">
                                {topics.map((topic) => (
                                    <div
                                        key={topic.id}
                                        className="p-4 bg-slate-50 rounded-lg"
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="font-medium text-slate-900">{topic.title}</h3>
                                            <button
                                                onClick={() => removeTopic(topic.id)}
                                                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                        {topic.description && (
                                            <p className="text-sm text-slate-600 mb-2">{topic.description}</p>
                                        )}
                                        {topic.category && (
                                            <span className="inline-block px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded">
                                                {topic.category}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* Agreements */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-xl font-bold text-slate-900 mb-6">
                            <CheckCircle2 className="w-6 h-6 inline mr-2" />
                            Acuerdos ({agreements.length})
                        </h2>

                        {/* Add Agreement Form */}
                        <div className="space-y-4 mb-6">
                            <textarea
                                value={newAgreement.description}
                                onChange={(e) => setNewAgreement({ ...newAgreement, description: e.target.value })}
                                placeholder="Descripción del acuerdo"
                                rows={2}
                                className="input-field"
                            />
                            <div className="flex gap-4">
                                <select
                                    value={newAgreement.priority}
                                    onChange={(e) => setNewAgreement({ ...newAgreement, priority: e.target.value as Priority })}
                                    className="flex-1 input-field"
                                >
                                    <option value={Priority.HIGH}>Prioridad Alta</option>
                                    <option value={Priority.MEDIUM}>Prioridad Media</option>
                                    <option value={Priority.LOW}>Prioridad Baja</option>
                                </select>
                                <button
                                    onClick={addAgreement}
                                    className="btn-secondary inline-flex items-center gap-2"
                                >
                                    <Plus className="w-5 h-5" />
                                    <span>Agregar Acuerdo</span>
                                </button>
                            </div>
                        </div>

                        {/* Agreements List */}
                        {agreements.length > 0 && (
                            <div className="space-y-2">
                                {agreements.map((agreement) => (
                                    <div
                                        key={agreement.id}
                                        className="flex items-start justify-between p-4 bg-slate-50 rounded-lg"
                                    >
                                        <div className="flex-1">
                                            <p className="text-slate-900">{agreement.description}</p>
                                            <span className={`inline-block mt-2 px-2 py-1 text-xs rounded ${agreement.priority === Priority.HIGH ? 'bg-red-100 text-red-700' :
                                                    agreement.priority === Priority.MEDIUM ? 'bg-yellow-100 text-yellow-700' :
                                                        'bg-blue-100 text-blue-700'
                                                }`}>
                                                Prioridad {agreement.priority === Priority.HIGH ? 'Alta' : agreement.priority === Priority.MEDIUM ? 'Media' : 'Baja'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => removeAgreement(agreement.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* Next Steps */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-xl font-bold text-slate-900 mb-6">
                            Compromisos / Next Steps ({nextSteps.length})
                        </h2>

                        {/* Add Next Step Form */}
                        <div className="space-y-4 mb-6">
                            <textarea
                                value={newNextStep.description}
                                onChange={(e) => setNewNextStep({ ...newNextStep, description: e.target.value })}
                                placeholder="Descripción del compromiso"
                                rows={2}
                                className="input-field"
                            />
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <input
                                    type="text"
                                    value={newNextStep.responsible}
                                    onChange={(e) => setNewNextStep({ ...newNextStep, responsible: e.target.value })}
                                    placeholder="Responsable"
                                    className="input-field"
                                />
                                <input
                                    type="email"
                                    value={newNextStep.responsibleEmail}
                                    onChange={(e) => setNewNextStep({ ...newNextStep, responsibleEmail: e.target.value })}
                                    placeholder="Email responsable (opcional)"
                                    className="input-field"
                                />
                                <input
                                    type="date"
                                    value={newNextStep.dueDate}
                                    onChange={(e) => setNewNextStep({ ...newNextStep, dueDate: e.target.value })}
                                    className="input-field"
                                />
                            </div>
                            <button
                                onClick={addNextStep}
                                className="btn-secondary inline-flex items-center gap-2"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Agregar Compromiso</span>
                            </button>
                        </div>

                        {/* Next Steps List */}
                        {nextSteps.length > 0 && (
                            <div className="space-y-2">
                                {nextSteps.map((step) => (
                                    <div
                                        key={step.id}
                                        className="flex items-start justify-between p-4 bg-slate-50 rounded-lg"
                                    >
                                        <div className="flex-1">
                                            <p className="font-medium text-slate-900">{step.description}</p>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                                                <span>👤 {step.responsible}</span>
                                                <span>📅 {step.dueDate}</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeNextStep(step.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* Footer Actions */}
                    <div className="flex gap-4 justify-end">
                        <Link
                            href={`/dashboard/bitacora/${params.id}`}
                            className="btn-secondary"
                        >
                            Cancelar
                        </Link>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
                        >
                            <Save className="w-5 h-5" />
                            <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
                        </button>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
