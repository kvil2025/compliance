'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
    Plus,
    X,
    FileText,
    CheckCircle2,
    Save
} from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Attendee, Topic, Agreement, NextStep, MeetingStatus, TaskStatus, Priority, ComplianceCategory } from '@/types';
import Link from 'next/link';

export default function NewMeetingPage() {
    const router = useRouter();
    const { userProfile } = useAuth();
    const [saving, setSaving] = useState(false);

    // Basic info
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [location, setLocation] = useState('');
    const [duration, setDuration] = useState(60);

    // Attendees
    const [attendees, setAttendees] = useState<Attendee[]>([]);
    const [newAttendeeName, setNewAttendeeName] = useState('');
    const [newAttendeeEmail, setNewAttendeeEmail] = useState('');
    const [newAttendeeRole, setNewAttendeeRole] = useState('');

    // Topics
    const [topics, setTopics] = useState<Topic[]>([]);
    const [newTopicTitle, setNewTopicTitle] = useState('');
    const [newTopicDescription, setNewTopicDescription] = useState('');
    const [newTopicCategory, setNewTopicCategory] = useState<ComplianceCategory | ''>('');

    // Agreements
    const [agreements, setAgreements] = useState<Agreement[]>([]);
    const [newAgreementDescription, setNewAgreementDescription] = useState('');
    const [newAgreementPriority, setNewAgreementPriority] = useState<Priority>(Priority.MEDIUM);

    // Next Steps
    const [nextSteps, setNextSteps] = useState<NextStep[]>([]);
    const [newStepDescription, setNewStepDescription] = useState('');
    const [newStepResponsible, setNewStepResponsible] = useState('');
    const [newStepResponsibleEmail, setNewStepResponsibleEmail] = useState('');
    const [newStepDueDate, setNewStepDueDate] = useState('');

    // Add Attendee
    const handleAddAttendee = () => {
        if (!newAttendeeName.trim()) return;

        const newAttendee: Attendee = {
            id: Date.now().toString(),
            name: newAttendeeName,
            email: newAttendeeEmail,
            role: newAttendeeRole,
            attended: true,
        };

        setAttendees([...attendees, newAttendee]);
        setNewAttendeeName('');
        setNewAttendeeEmail('');
        setNewAttendeeRole('');
    };

    const handleRemoveAttendee = (id: string) => {
        setAttendees(attendees.filter(a => a.id !== id));
    };

    // Add Topic
    const handleAddTopic = () => {
        if (!newTopicTitle.trim()) return;

        const newTopic: Topic = {
            id: Date.now().toString(),
            title: newTopicTitle,
            description: newTopicDescription,
            category: newTopicCategory || undefined,
        };

        setTopics([...topics, newTopic]);
        setNewTopicTitle('');
        setNewTopicDescription('');
        setNewTopicCategory('');
    };

    const handleRemoveTopic = (id: string) => {
        setTopics(topics.filter(t => t.id !== id));
    };

    // Add Agreement
    const handleAddAgreement = () => {
        if (!newAgreementDescription.trim()) return;

        const newAgreement: Agreement = {
            id: Date.now().toString(),
            description: newAgreementDescription,
            priority: newAgreementPriority,
        };

        setAgreements([...agreements, newAgreement]);
        setNewAgreementDescription('');
        setNewAgreementPriority(Priority.MEDIUM);
    };

    const handleRemoveAgreement = (id: string) => {
        setAgreements(agreements.filter(a => a.id !== id));
    };

    // Add Next Step
    const handleAddNextStep = () => {
        if (!newStepDescription.trim() || !newStepResponsible.trim() || !newStepDueDate) return;

        const newStep: NextStep = {
            id: Date.now().toString(),
            description: newStepDescription,
            responsible: newStepResponsible,
            responsibleEmail: newStepResponsibleEmail,
            dueDate: new Date(newStepDueDate),
            status: TaskStatus.PENDING,
        };

        setNextSteps([...nextSteps, newStep]);
        setNewStepDescription('');
        setNewStepResponsible('');
        setNewStepResponsibleEmail('');
        setNewStepDueDate('');
    };

    const handleRemoveNextStep = (id: string) => {
        setNextSteps(nextSteps.filter(s => s.id !== id));
    };

    // Save Meeting
    const handleSave = async () => {
        if (!userProfile?.uid) {
            alert('Error: No se pudo identificar tu usuario');
            return;
        }

        if (!title.trim() || !date || !time || !location.trim()) {
            alert('Por favor completa todos los campos obligatorios (Título, Fecha, Hora, Ubicación)');
            return;
        }

        setSaving(true);
        try {
            const tenantId = userProfile.tenantId || userProfile.uid;
            const meetingDate = new Date(date);

            const meetingData = {
                tenantId,
                createdBy: userProfile.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),

                // Basic info
                title,
                date: meetingDate,
                time,
                location,
                duration,

                // Participants
                attendees,

                // Content
                topics,
                agreements,
                nextSteps,

                // Status
                status: MeetingStatus.SCHEDULED,
            };

            const docRef = await addDoc(collection(db, 'bitacora_meetings'), meetingData);
            router.push(`/dashboard/bitacora/${docRef.id}`);
        } catch (error) {
            console.error('Error saving meeting:', error);
            alert('Error al guardar la reunión. Por favor intenta de nuevo.');
        } finally {
            setSaving(false);
        }
    };

    const getCategoryLabel = (category: ComplianceCategory) => {
        const labels = {
            [ComplianceCategory.PENAL]: 'Cumplimiento Penal',
            [ComplianceCategory.LABORAL]: 'Cumplimiento Laboral',
            [ComplianceCategory.MEDIOAMBIENTAL]: 'Cumplimiento Ambiental',
            [ComplianceCategory.SEGURIDAD]: 'Seguridad y Salud Ocupacional',
        };
        return labels[category];
    };

    const getPriorityLabel = (priority: Priority) => {
        const labels = {
            [Priority.HIGH]: 'Alta',
            [Priority.MEDIUM]: 'Media',
            [Priority.LOW]: 'Baja',
        };
        return labels[priority];
    };

    const getPriorityColor = (priority: Priority) => {
        const colors = {
            [Priority.HIGH]: 'bg-red-100 text-red-700',
            [Priority.MEDIUM]: 'bg-yellow-100 text-yellow-700',
            [Priority.LOW]: 'bg-blue-100 text-blue-700',
        };
        return colors[priority];
    };

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/dashboard/bitacora"
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="w-6 h-6 text-slate-600" />
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900">Nueva Reunión</h1>
                                <p className="text-slate-600">Documenta una nueva reunión de cumplimiento</p>
                            </div>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save className="w-5 h-5" />
                            <span>{saving ? 'Guardando...' : 'Guardar Reunión'}</span>
                        </button>
                    </div>

                    {/* Basic Information */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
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
                                    placeholder="Ej: Reunión Mensual de Cumplimiento"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <Calendar className="w-4 h-4 inline mr-1" />
                                    Fecha *
                                </label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <Clock className="w-4 h-4 inline mr-1" />
                                    Hora *
                                </label>
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <MapPin className="w-4 h-4 inline mr-1" />
                                    Ubicación *
                                </label>
                                <input
                                    type="text"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    placeholder="Ej: Sala de Reuniones, Oficina Principal"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                                    min="15"
                                    step="15"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* Attendees */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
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
                                value={newAttendeeName}
                                onChange={(e) => setNewAttendeeName(e.target.value)}
                                placeholder="Nombre completo"
                                className="px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <input
                                type="email"
                                value={newAttendeeEmail}
                                onChange={(e) => setNewAttendeeEmail(e.target.value)}
                                placeholder="Email (opcional)"
                                className="px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <input
                                type="text"
                                value={newAttendeeRole}
                                onChange={(e) => setNewAttendeeRole(e.target.value)}
                                placeholder="Cargo/Rol"
                                className="px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <button
                                onClick={handleAddAttendee}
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
                                            onClick={() => handleRemoveAttendee(attendee.id)}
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
                        transition={{ delay: 0.2 }}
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
                                value={newTopicTitle}
                                onChange={(e) => setNewTopicTitle(e.target.value)}
                                placeholder="Título del tema"
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <textarea
                                value={newTopicDescription}
                                onChange={(e) => setNewTopicDescription(e.target.value)}
                                placeholder="Descripción del tema"
                                rows={3}
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <div className="flex gap-4">
                                <select
                                    value={newTopicCategory}
                                    onChange={(e) => setNewTopicCategory(e.target.value as ComplianceCategory | '')}
                                    className="flex-1 px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                >
                                    <option value="">Categoría (opcional)</option>
                                    {Object.values(ComplianceCategory).map(cat => (
                                        <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleAddTopic}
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
                                                onClick={() => handleRemoveTopic(topic.id)}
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
                                                {getCategoryLabel(topic.category)}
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
                        transition={{ delay: 0.3 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-xl font-bold text-slate-900 mb-6">
                            <CheckCircle2 className="w-6 h-6 inline mr-2" />
                            Acuerdos ({agreements.length})
                        </h2>

                        {/* Add Agreement Form */}
                        <div className="space-y-4 mb-6">
                            <textarea
                                value={newAgreementDescription}
                                onChange={(e) => setNewAgreementDescription(e.target.value)}
                                placeholder="Descripción del acuerdo"
                                rows={2}
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <div className="flex gap-4">
                                <select
                                    value={newAgreementPriority}
                                    onChange={(e) => setNewAgreementPriority(e.target.value as Priority)}
                                    className="flex-1 px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                >
                                    {Object.values(Priority).map(priority => (
                                        <option key={priority} value={priority}>
                                            Prioridad {getPriorityLabel(priority)}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleAddAgreement}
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
                                            <span className={`inline-block mt-2 px-2 py-1 text-xs rounded ${getPriorityColor(agreement.priority)}`}>
                                                Prioridad {getPriorityLabel(agreement.priority)}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveAgreement(agreement.id)}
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
                        transition={{ delay: 0.4 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-xl font-bold text-slate-900 mb-6">
                            Compromisos / Next Steps ({nextSteps.length})
                        </h2>

                        {/* Add Next Step Form */}
                        <div className="space-y-4 mb-6">
                            <textarea
                                value={newStepDescription}
                                onChange={(e) => setNewStepDescription(e.target.value)}
                                placeholder="Descripción del compromiso"
                                rows={2}
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <input
                                    type="text"
                                    value={newStepResponsible}
                                    onChange={(e) => setNewStepResponsible(e.target.value)}
                                    placeholder="Responsable"
                                    className="px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                                <input
                                    type="email"
                                    value={newStepResponsibleEmail}
                                    onChange={(e) => setNewStepResponsibleEmail(e.target.value)}
                                    placeholder="Email responsable (opcional)"
                                    className="px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                                <input
                                    type="date"
                                    value={newStepDueDate}
                                    onChange={(e) => setNewStepDueDate(e.target.value)}
                                    className="px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>
                            <button
                                onClick={handleAddNextStep}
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
                                                <span>📅 {new Date(step.dueDate).toLocaleDateString('es-CL')}</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveNextStep(step.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* Save Button (Footer) */}
                    <div className="flex justify-end gap-4">
                        <Link
                            href="/dashboard/bitacora"
                            className="btn-secondary inline-flex items-center gap-2"
                        >
                            Cancelar
                        </Link>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save className="w-5 h-5" />
                            <span>{saving ? 'Guardando...' : 'Guardar Reunión'}</span>
                        </button>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
