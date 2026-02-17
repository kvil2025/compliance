'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Save,
    GraduationCap,
    Calendar,
    Clock,
    MapPin,
    Video,
    Users,
    FileText,
    Award,
    Plus,
    X,
} from 'lucide-react';
import { doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Training, TrainingStatus, TrainingModality, TrainingType, ComplianceCategory } from '@/types';

export default function EditTrainingPage() {
    const params = useParams();
    const router = useRouter();
    const { userProfile } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState<ComplianceCategory>(ComplianceCategory.PENAL);
    const [type, setType] = useState<TrainingType>(TrainingType.INDUCTION);
    const [modality, setModality] = useState<TrainingModality>(TrainingModality.VIRTUAL);
    const [startDate, setStartDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [duration, setDuration] = useState(60);
    const [instructor, setInstructor] = useState('');
    const [instructorEmail, setInstructorEmail] = useState('');
    const [instructorOrganization, setInstructorOrganization] = useState('');
    const [location, setLocation] = useState('');
    const [virtualLink, setVirtualLink] = useState('');
    const [maxParticipants, setMaxParticipants] = useState<number | undefined>(undefined);
    const [status, setStatus] = useState<TrainingStatus>(TrainingStatus.SCHEDULED);

    // Arrays
    const [objectives, setObjectives] = useState<string[]>(['']);
    const [topics, setTopics] = useState<string[]>(['']);
    const [targetAudience, setTargetAudience] = useState<string[]>(['']);

    useEffect(() => {
        const fetchTraining = async () => {
            if (!params.id || !userProfile?.uid) return;

            try {
                const docRef = doc(db, 'trainings', params.id as string);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data() as Training;

                    // Set basic fields
                    setTitle(data.title);
                    setDescription(data.description);
                    setCategory(data.category);
                    setType(data.type);
                    setModality(data.modality);
                    setDuration(data.duration);
                    setInstructor(data.instructor);
                    setInstructorEmail(data.instructorEmail || '');
                    setInstructorOrganization(data.instructorOrganization || '');
                    setLocation(data.location || '');
                    setVirtualLink(data.virtualLink || '');
                    setMaxParticipants(data.maxParticipants);
                    setStatus(data.status);

                    // Set date and time - Handle both Firestore Timestamp and Date types
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const startDateRaw = data.startDate as any;
                    const startDateTime = startDateRaw?.toDate ? startDateRaw.toDate() : new Date(startDateRaw);
                    setStartDate(startDateTime.toISOString().split('T')[0]);
                    setStartTime(startDateTime.toTimeString().slice(0, 5));

                    // Set arrays
                    setObjectives(data.objectives && data.objectives.length > 0 ? data.objectives : ['']);
                    setTopics(data.topics && data.topics.length > 0 ? data.topics : ['']);
                    setTargetAudience(data.targetAudience && data.targetAudience.length > 0 ? data.targetAudience : ['']);
                } else {
                    console.error('Training not found');
                    router.push('/dashboard/academia');
                }
            } catch (error) {
                console.error('Error fetching training:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTraining();
    }, [params.id, userProfile, router]);

    const handleAddObjective = () => {
        setObjectives([...objectives, '']);
    };

    const handleRemoveObjective = (index: number) => {
        setObjectives(objectives.filter((_, i) => i !== index));
    };

    const handleObjectiveChange = (index: number, value: string) => {
        const newObjectives = [...objectives];
        newObjectives[index] = value;
        setObjectives(newObjectives);
    };

    const handleAddTopic = () => {
        setTopics([...topics, '']);
    };

    const handleRemoveTopic = (index: number) => {
        setTopics(topics.filter((_, i) => i !== index));
    };

    const handleTopicChange = (index: number, value: string) => {
        const newTopics = [...topics];
        newTopics[index] = value;
        setTopics(newTopics);
    };

    const handleAddAudience = () => {
        setTargetAudience([...targetAudience, '']);
    };

    const handleRemoveAudience = (index: number) => {
        setTargetAudience(targetAudience.filter((_, i) => i !== index));
    };

    const handleAudienceChange = (index: number, value: string) => {
        const newAudience = [...targetAudience];
        newAudience[index] = value;
        setTargetAudience(newAudience);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!params.id) return;

        setSaving(true);

        try {
            // Combine date and time
            const startDateTime = new Date(`${startDate}T${startTime}`);

            const updateData = {
                title,
                description,
                category,
                type,
                modality,
                startDate: Timestamp.fromDate(startDateTime),
                duration,
                instructor,
                instructorEmail: instructorEmail || undefined,
                instructorOrganization: instructorOrganization || undefined,
                location: modality !== TrainingModality.VIRTUAL ? location : undefined,
                virtualLink: modality !== TrainingModality.IN_PERSON ? virtualLink : undefined,
                maxParticipants: maxParticipants || undefined,
                status,
                objectives: objectives.filter(obj => obj.trim() !== ''),
                topics: topics.filter(topic => topic.trim() !== ''),
                targetAudience: targetAudience.filter(aud => aud.trim() !== ''),
                updatedAt: Timestamp.now(),
            };

            await updateDoc(doc(db, 'trainings', params.id as string), updateData);
            router.push(`/dashboard/academia/${params.id}`);
        } catch (error) {
            console.error('Error updating training:', error);
            alert('Error al actualizar la capacitación');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <ProtectedRoute>
                <DashboardLayout>
                    <div className="flex items-center justify-center min-h-[60vh]">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900 mx-auto mb-4"></div>
                            <p className="text-slate-600">Cargando capacitación...</p>
                        </div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-6 h-6 text-slate-600" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                                <GraduationCap className="w-8 h-8 text-primary-600" />
                                Editar Capacitación
                            </h1>
                            <p className="text-slate-600 mt-1">
                                Modifica la información de la capacitación
                            </p>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Information */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-bold text-slate-900 mb-4">Información Básica</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Título *
                                    </label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="input-field"
                                        required
                                        placeholder="Ej: Introducción a la Ley 20.393"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Descripción *
                                    </label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="input-field min-h-[100px]"
                                        required
                                        placeholder="Describe brevemente el contenido de la capacitación"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Categoría *
                                        </label>
                                        <select
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value as ComplianceCategory)}
                                            className="input-field"
                                            required
                                        >
                                            <option value={ComplianceCategory.PENAL}>Cumplimiento Penal</option>
                                            <option value={ComplianceCategory.LABORAL}>Cumplimiento Laboral</option>
                                            <option value={ComplianceCategory.MEDIOAMBIENTAL}>Cumplimiento Ambiental</option>
                                            <option value={ComplianceCategory.SEGURIDAD}>Seguridad y Salud Ocupacional</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Tipo *
                                        </label>
                                        <select
                                            value={type}
                                            onChange={(e) => setType(e.target.value as TrainingType)}
                                            className="input-field"
                                            required
                                        >
                                            <option value={TrainingType.INDUCTION}>Inducción</option>
                                            <option value={TrainingType.REFRESHER}>Reforzamiento</option>
                                            <option value={TrainingType.SPECIALIZED}>Especializada</option>
                                            <option value={TrainingType.CERTIFICATION}>Certificación</option>
                                            <option value={TrainingType.WORKSHOP}>Taller</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Estado *
                                    </label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as TrainingStatus)}
                                        className="input-field"
                                        required
                                    >
                                        <option value={TrainingStatus.SCHEDULED}>Programada</option>
                                        <option value={TrainingStatus.IN_PROGRESS}>En Curso</option>
                                        <option value={TrainingStatus.COMPLETED}>Completada</option>
                                        <option value={TrainingStatus.CANCELLED}>Cancelada</option>
                                    </select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Schedule */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <Calendar className="w-6 h-6 text-primary-600" />
                                Programación
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Fecha *
                                    </label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="input-field"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Hora *
                                    </label>
                                    <input
                                        type="time"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="input-field"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Duración (min) *
                                    </label>
                                    <input
                                        type="number"
                                        value={duration}
                                        onChange={(e) => setDuration(parseInt(e.target.value))}
                                        className="input-field"
                                        required
                                        min="1"
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Modality */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-bold text-slate-900 mb-4">Modalidad</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Tipo de Modalidad *
                                    </label>
                                    <select
                                        value={modality}
                                        onChange={(e) => setModality(e.target.value as TrainingModality)}
                                        className="input-field"
                                        required
                                    >
                                        <option value={TrainingModality.VIRTUAL}>Virtual</option>
                                        <option value={TrainingModality.IN_PERSON}>Presencial</option>
                                        <option value={TrainingModality.HYBRID}>Híbrido</option>
                                    </select>
                                </div>

                                {modality !== TrainingModality.VIRTUAL && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            <MapPin className="w-4 h-4 inline mr-1" />
                                            Ubicación
                                        </label>
                                        <input
                                            type="text"
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                            className="input-field"
                                            placeholder="Ej: Sala de Conferencias, Piso 3"
                                        />
                                    </div>
                                )}

                                {modality !== TrainingModality.IN_PERSON && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            <Video className="w-4 h-4 inline mr-1" />
                                            Enlace Virtual
                                        </label>
                                        <input
                                            type="url"
                                            value={virtualLink}
                                            onChange={(e) => setVirtualLink(e.target.value)}
                                            className="input-field"
                                            placeholder="https://..."
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        <Users className="w-4 h-4 inline mr-1" />
                                        Máximo de Participantes
                                    </label>
                                    <input
                                        type="number"
                                        value={maxParticipants || ''}
                                        onChange={(e) => setMaxParticipants(e.target.value ? parseInt(e.target.value) : undefined)}
                                        className="input-field"
                                        placeholder="Dejar vacío para sin límite"
                                        min="1"
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Instructor */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <GraduationCap className="w-6 h-6 text-primary-600" />
                                Instructor
                            </h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Nombre *
                                    </label>
                                    <input
                                        type="text"
                                        value={instructor}
                                        onChange={(e) => setInstructor(e.target.value)}
                                        className="input-field"
                                        required
                                        placeholder="Nombre del instructor"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            value={instructorEmail}
                                            onChange={(e) => setInstructorEmail(e.target.value)}
                                            className="input-field"
                                            placeholder="email@ejemplo.com"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Organización
                                        </label>
                                        <input
                                            type="text"
                                            value={instructorOrganization}
                                            onChange={(e) => setInstructorOrganization(e.target.value)}
                                            className="input-field"
                                            placeholder="Nombre de la organización"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Objectives */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <Award className="w-6 h-6 text-primary-600" />
                                    Objetivos de Aprendizaje
                                </h2>
                                <button
                                    type="button"
                                    onClick={handleAddObjective}
                                    className="btn-secondary inline-flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" />
                                    Agregar
                                </button>
                            </div>
                            <div className="space-y-3">
                                {objectives.map((objective, index) => (
                                    <div key={index} className="flex gap-2">
                                        <input
                                            type="text"
                                            value={objective}
                                            onChange={(e) => handleObjectiveChange(index, e.target.value)}
                                            className="input-field flex-1"
                                            placeholder={`Objetivo ${index + 1}`}
                                        />
                                        {objectives.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveObjective(index)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Topics */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <FileText className="w-6 h-6 text-primary-600" />
                                    Temas a Tratar
                                </h2>
                                <button
                                    type="button"
                                    onClick={handleAddTopic}
                                    className="btn-secondary inline-flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" />
                                    Agregar
                                </button>
                            </div>
                            <div className="space-y-3">
                                {topics.map((topic, index) => (
                                    <div key={index} className="flex gap-2">
                                        <input
                                            type="text"
                                            value={topic}
                                            onChange={(e) => handleTopicChange(index, e.target.value)}
                                            className="input-field flex-1"
                                            placeholder={`Tema ${index + 1}`}
                                        />
                                        {topics.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveTopic(index)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Target Audience */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <Users className="w-6 h-6 text-primary-600" />
                                    Público Objetivo
                                </h2>
                                <button
                                    type="button"
                                    onClick={handleAddAudience}
                                    className="btn-secondary inline-flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" />
                                    Agregar
                                </button>
                            </div>
                            <div className="space-y-3">
                                {targetAudience.map((audience, index) => (
                                    <div key={index} className="flex gap-2">
                                        <input
                                            type="text"
                                            value={audience}
                                            onChange={(e) => handleAudienceChange(index, e.target.value)}
                                            className="input-field flex-1"
                                            placeholder={`Ej: Gerentes, Supervisores, Todo el personal`}
                                        />
                                        {targetAudience.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveAudience(index)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Actions */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 }}
                            className="flex gap-4 justify-end"
                        >
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="btn-secondary"
                                disabled={saving}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="btn-primary inline-flex items-center gap-2"
                                disabled={saving}
                            >
                                <Save className="w-5 h-5" />
                                <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
                            </button>
                        </motion.div>
                    </form>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
