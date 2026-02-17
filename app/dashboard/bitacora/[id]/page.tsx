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
    Download,
    AlertCircle,
    Edit,
    Trash2
} from 'lucide-react';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Meeting, MeetingStatus, TaskStatus, Priority, ComplianceCategory } from '@/types';
import Link from 'next/link';
import { generateMeetingPDF } from '@/lib/pdf/meeting-pdf';

export default function MeetingDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { userProfile } = useAuth();
    const [meeting, setMeeting] = useState<Meeting | null>(null);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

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
                    setMeeting({
                        id: docSnap.id,
                        ...data,
                        date: data.date?.toDate() || new Date(),
                        createdAt: data.createdAt?.toDate() || new Date(),
                        updatedAt: data.updatedAt?.toDate() || new Date(),
                        nextSteps: data.nextSteps?.map((step: any) => ({
                            ...step,
                            dueDate: step.dueDate?.toDate ? step.dueDate.toDate() : new Date(step.dueDate),
                        })) || [],
                    } as Meeting);
                }
            } catch (error) {
                console.error('Error fetching meeting:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMeeting();
    }, [params.id]);

    const handleExportPDF = async () => {
        if (!meeting) return;

        setExporting(true);
        try {
            generateMeetingPDF(meeting);
        } catch (error) {
            console.error('Error exporting PDF:', error);
            alert('Error al exportar PDF');
        } finally {
            setExporting(false);
        }
    };

    const handleEdit = () => {
        router.push(`/dashboard/bitacora/${params.id}/edit`);
    };

    const handleDelete = async () => {
        if (!meeting || !params.id || typeof params.id !== 'string') return;

        setDeleting(true);
        try {
            const docRef = doc(db, 'bitacora_meetings', params.id);
            await deleteDoc(docRef);
            router.push('/dashboard/bitacora');
        } catch (error) {
            console.error('Error deleting meeting:', error);
            alert('Error al eliminar la reunión');
            setDeleting(false);
        }
    };

    const getStatusColor = (status: MeetingStatus) => {
        switch (status) {
            case MeetingStatus.SCHEDULED:
                return 'bg-yellow-100 text-yellow-700';
            case MeetingStatus.COMPLETED:
                return 'bg-green-100 text-green-700';
            case MeetingStatus.CANCELLED:
                return 'bg-red-100 text-red-700';
        }
    };

    const getStatusLabel = (status: MeetingStatus) => {
        switch (status) {
            case MeetingStatus.SCHEDULED:
                return 'Programada';
            case MeetingStatus.COMPLETED:
                return 'Completada';
            case MeetingStatus.CANCELLED:
                return 'Cancelada';
        }
    };

    const getTaskStatusColor = (status: TaskStatus) => {
        switch (status) {
            case TaskStatus.PENDING:
                return 'bg-slate-100 text-slate-700';
            case TaskStatus.IN_PROGRESS:
                return 'bg-blue-100 text-blue-700';
            case TaskStatus.COMPLETED:
                return 'bg-green-100 text-green-700';
            case TaskStatus.OVERDUE:
                return 'bg-red-100 text-red-700';
        }
    };

    const getTaskStatusLabel = (status: TaskStatus) => {
        switch (status) {
            case TaskStatus.PENDING:
                return 'Pendiente';
            case TaskStatus.IN_PROGRESS:
                return 'En Progreso';
            case TaskStatus.COMPLETED:
                return 'Completado';
            case TaskStatus.OVERDUE:
                return 'Vencido';
        }
    };

    const getPriorityColor = (priority: Priority) => {
        switch (priority) {
            case Priority.HIGH:
                return 'bg-red-100 text-red-700';
            case Priority.MEDIUM:
                return 'bg-yellow-100 text-yellow-700';
            case Priority.LOW:
                return 'bg-blue-100 text-blue-700';
        }
    };

    const getPriorityLabel = (priority: Priority) => {
        switch (priority) {
            case Priority.HIGH:
                return 'Alta';
            case Priority.MEDIUM:
                return 'Media';
            case Priority.LOW:
                return 'Baja';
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

    if (!meeting) {
        return (
            <ProtectedRoute>
                <DashboardLayout>
                    <div className="flex items-center justify-center min-h-[60vh]">
                        <div className="text-center">
                            <AlertCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold text-slate-900 mb-2">Reunión no encontrada</h2>
                            <p className="text-slate-600 mb-6">La reunión que buscas no existe o no tienes acceso a ella.</p>
                            <Link href="/dashboard/bitacora" className="btn-primary inline-flex items-center gap-2">
                                <ArrowLeft className="w-5 h-5" />
                                <span>Volver a Bitácora</span>
                            </Link>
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
                        className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
                    >
                        <div className="flex items-start gap-4">
                            <Link
                                href="/dashboard/bitacora"
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="w-6 h-6 text-slate-600" />
                            </Link>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h1 className="text-3xl font-bold text-slate-900">{meeting.title}</h1>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(meeting.status)}`}>
                                        {getStatusLabel(meeting.status)}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 text-slate-600">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        <span>{meeting.date.toLocaleDateString('es-CL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" />
                                        <span>{meeting.time} ({meeting.duration} min)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        <span>{meeting.location}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleEdit}
                                className="btn-secondary inline-flex items-center gap-2"
                            >
                                <Edit className="w-5 h-5" />
                                <span>Editar</span>
                            </button>
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                className="btn-secondary inline-flex items-center gap-2 text-red-600 hover:bg-red-50"
                            >
                                <Trash2 className="w-5 h-5" />
                                <span>Eliminar</span>
                            </button>
                            <button
                                onClick={handleExportPDF}
                                disabled={exporting}
                                className="btn-secondary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Download className="w-5 h-5" />
                                <span>{exporting ? 'Generando...' : 'Exportar PDF'}</span>
                            </button>
                        </div>
                    </motion.div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <Users className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-slate-900 mb-1">{meeting.attendees?.length || 0}</p>
                            <p className="text-sm text-slate-600">Asistentes</p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                    <FileText className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-slate-900 mb-1">{meeting.topics?.length || 0}</p>
                            <p className="text-sm text-slate-600">Temas Tratados</p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-slate-900 mb-1">{meeting.agreements?.length || 0}</p>
                            <p className="text-sm text-slate-600">Acuerdos</p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                    <CheckCircle2 className="w-6 h-6 text-orange-600" />
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-slate-900 mb-1">{meeting.nextSteps?.length || 0}</p>
                            <p className="text-sm text-slate-600">Compromisos</p>
                        </motion.div>
                    </div>

                    {/* Attendees */}
                    {meeting.attendees && meeting.attendees.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <Users className="w-6 h-6" />
                                Asistentes ({meeting.attendees.length})
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {meeting.attendees.map((attendee) => (
                                    <div
                                        key={attendee.id}
                                        className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg"
                                    >
                                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                                            <Users className="w-5 h-5 text-primary-700" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-slate-900">{attendee.name}</p>
                                            {attendee.role && (
                                                <p className="text-sm text-slate-600">{attendee.role}</p>
                                            )}
                                            {attendee.email && (
                                                <p className="text-sm text-slate-500">{attendee.email}</p>
                                            )}
                                        </div>
                                        {attendee.attended && (
                                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Topics */}
                    {meeting.topics && meeting.topics.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <FileText className="w-6 h-6" />
                                Temas Tratados ({meeting.topics.length})
                            </h2>
                            <div className="space-y-4">
                                {meeting.topics.map((topic, index) => (
                                    <div
                                        key={topic.id}
                                        className="p-4 bg-slate-50 rounded-lg"
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="font-medium text-slate-900">
                                                {index + 1}. {topic.title}
                                            </h3>
                                            {topic.category && (
                                                <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded">
                                                    {getCategoryLabel(topic.category)}
                                                </span>
                                            )}
                                        </div>
                                        {topic.description && (
                                            <p className="text-sm text-slate-600">{topic.description}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Agreements */}
                    {meeting.agreements && meeting.agreements.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <CheckCircle2 className="w-6 h-6" />
                                Acuerdos ({meeting.agreements.length})
                            </h2>
                            <div className="space-y-3">
                                {meeting.agreements.map((agreement, index) => (
                                    <div
                                        key={agreement.id}
                                        className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg"
                                    >
                                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-sm font-bold text-green-700">{index + 1}</span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-slate-900">{agreement.description}</p>
                                            <span className={`inline-block mt-2 px-2 py-1 text-xs rounded ${getPriorityColor(agreement.priority)}`}>
                                                Prioridad {getPriorityLabel(agreement.priority)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Next Steps */}
                    {meeting.nextSteps && meeting.nextSteps.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-bold text-slate-900 mb-6">
                                Compromisos / Next Steps ({meeting.nextSteps.length})
                            </h2>
                            <div className="space-y-3">
                                {meeting.nextSteps.map((step, index) => (
                                    <div
                                        key={step.id}
                                        className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg"
                                    >
                                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-sm font-bold text-orange-700">{index + 1}</span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-slate-900 mb-2">{step.description}</p>
                                            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                                                <div className="flex items-center gap-1">
                                                    <Users className="w-4 h-4" />
                                                    <span>{step.responsible}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    <span>{new Date(step.dueDate).toLocaleDateString('es-CL')}</span>
                                                </div>
                                                <span className={`px-2 py-1 text-xs rounded ${getTaskStatusColor(step.status)}`}>
                                                    {getTaskStatusLabel(step.status)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Delete Confirmation Modal */}
                {showDeleteModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-card p-6 max-w-md w-full mx-4"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                    <AlertCircle className="w-6 h-6 text-red-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Eliminar Reunión</h3>
                                    <p className="text-sm text-slate-600">Esta acción no se puede deshacer</p>
                                </div>
                            </div>
                            <p className="text-slate-700 mb-6">
                                ¿Estás seguro de que deseas eliminar la reunión <strong>"{meeting?.title}"</strong>?
                                Se perderán todos los datos asociados incluyendo asistentes, temas, acuerdos y compromisos.
                            </p>
                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    disabled={deleting}
                                    className="btn-secondary disabled:opacity-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={deleting}
                                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
                                >
                                    {deleting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            <span>Eliminando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 className="w-4 h-4" />
                                            <span>Eliminar</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </DashboardLayout>
        </ProtectedRoute>
    );
}
