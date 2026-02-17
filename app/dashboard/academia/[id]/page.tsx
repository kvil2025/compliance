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
    Video,
    Users,
    GraduationCap,
    Award,
    FileText,
    Edit,
    Trash2,
    UserPlus,
    Download,
    CheckCircle2,
    XCircle,
} from 'lucide-react';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Training, TrainingStatus, TrainingModality, ComplianceCategory } from '@/types';
import Link from 'next/link';
import { GenerateCertificatesModal } from '@/components/certificates/GenerateCertificatesModal';

export default function TrainingDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { userProfile } = useAuth();
    const [training, setTraining] = useState<Training | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showCertificatesModal, setShowCertificatesModal] = useState(false);

    useEffect(() => {
        const fetchTraining = async () => {
            if (!params.id || !userProfile?.uid) return;

            try {
                const docRef = doc(db, 'trainings', params.id as string);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setTraining({
                        id: docSnap.id,
                        ...data,
                        startDate: data.startDate?.toDate(),
                        endDate: data.endDate?.toDate(),
                        createdAt: data.createdAt?.toDate(),
                        updatedAt: data.updatedAt?.toDate(),
                    } as Training);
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

    const handleEdit = () => {
        router.push(`/dashboard/academia/${params.id}/edit`);
    };

    const handleDelete = async () => {
        if (!params.id) return;

        setDeleting(true);
        try {
            await deleteDoc(doc(db, 'trainings', params.id as string));
            router.push('/dashboard/academia');
        } catch (error) {
            console.error('Error deleting training:', error);
            alert('Error al eliminar la capacitación');
        } finally {
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    const getStatusColor = (status: TrainingStatus) => {
        const colors = {
            [TrainingStatus.SCHEDULED]: 'bg-blue-100 text-blue-700',
            [TrainingStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-700',
            [TrainingStatus.COMPLETED]: 'bg-green-100 text-green-700',
            [TrainingStatus.CANCELLED]: 'bg-red-100 text-red-700',
        };
        return colors[status];
    };

    const getStatusLabel = (status: TrainingStatus) => {
        const labels = {
            [TrainingStatus.SCHEDULED]: 'Programada',
            [TrainingStatus.IN_PROGRESS]: 'En Curso',
            [TrainingStatus.COMPLETED]: 'Completada',
            [TrainingStatus.CANCELLED]: 'Cancelada',
        };
        return labels[status];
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

    const getModalityLabel = (modality: TrainingModality) => {
        const labels = {
            [TrainingModality.IN_PERSON]: 'Presencial',
            [TrainingModality.VIRTUAL]: 'Virtual',
            [TrainingModality.HYBRID]: 'Híbrido',
        };
        return labels[modality];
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

    if (!training) {
        return (
            <ProtectedRoute>
                <DashboardLayout>
                    <div className="text-center py-12">
                        <p className="text-slate-600">Capacitación no encontrada</p>
                        <Link href="/dashboard/academia" className="btn-primary mt-4 inline-block">
                            Volver a Academia
                        </Link>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    const attendedCount = training.participants.filter(p => p.attended).length;
    const passedCount = training.participants.filter(p => p.passed).length;
    const certificatesIssuedCount = training.participants.filter(p => p.certificateIssued).length;

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => router.back()}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="w-6 h-6 text-slate-600" />
                            </button>
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <h1 className="text-3xl font-bold text-slate-900">
                                        {training.title}
                                    </h1>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(training.status)}`}>
                                        {getStatusLabel(training.status)}
                                    </span>
                                </div>
                                <p className="text-slate-600">{training.description}</p>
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
                        </div>
                    </div>

                    {/* Info Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <Calendar className="w-5 h-5 text-primary-600" />
                                <span className="text-sm text-slate-600">Fecha</span>
                            </div>
                            <p className="text-lg font-semibold text-slate-900">
                                {training.startDate.toLocaleDateString('es-CL', {
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </p>
                            <p className="text-sm text-slate-600">
                                {training.startDate.toLocaleTimeString('es-CL', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <Clock className="w-5 h-5 text-primary-600" />
                                <span className="text-sm text-slate-600">Duración</span>
                            </div>
                            <p className="text-lg font-semibold text-slate-900">
                                {training.duration} minutos
                            </p>
                            <p className="text-sm text-slate-600">
                                {Math.floor(training.duration / 60)}h {training.duration % 60}min
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center gap-3 mb-2">
                                {training.modality === TrainingModality.VIRTUAL ? (
                                    <Video className="w-5 h-5 text-primary-600" />
                                ) : (
                                    <MapPin className="w-5 h-5 text-primary-600" />
                                )}
                                <span className="text-sm text-slate-600">Modalidad</span>
                            </div>
                            <p className="text-lg font-semibold text-slate-900">
                                {getModalityLabel(training.modality)}
                            </p>
                            <p className="text-sm text-slate-600">
                                {training.modality === TrainingModality.VIRTUAL
                                    ? 'En línea'
                                    : training.location || 'Por definir'}
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <Users className="w-5 h-5 text-primary-600" />
                                <span className="text-sm text-slate-600">Participantes</span>
                            </div>
                            <p className="text-lg font-semibold text-slate-900">
                                {training.participants.length}
                                {training.maxParticipants && ` / ${training.maxParticipants}`}
                            </p>
                            <p className="text-sm text-slate-600">
                                {attendedCount} asistieron
                            </p>
                        </motion.div>
                    </div>

                    {/* Main Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Column */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Instructor */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="glass-card p-6"
                            >
                                <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <GraduationCap className="w-6 h-6 text-primary-600" />
                                    Instructor
                                </h2>
                                <div className="space-y-2">
                                    <p className="text-lg font-semibold text-slate-900">{training.instructor}</p>
                                    {training.instructorEmail && (
                                        <p className="text-slate-600">{training.instructorEmail}</p>
                                    )}
                                    {training.instructorOrganization && (
                                        <p className="text-sm text-slate-500">{training.instructorOrganization}</p>
                                    )}
                                </div>
                            </motion.div>

                            {/* Objectives */}
                            {training.objectives && training.objectives.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="glass-card p-6"
                                >
                                    <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                                        <Award className="w-6 h-6 text-primary-600" />
                                        Objetivos de Aprendizaje
                                    </h2>
                                    <ul className="space-y-2">
                                        {training.objectives.map((objective, index) => (
                                            <li key={index} className="flex items-start gap-2">
                                                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                                <span className="text-slate-700">{objective}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </motion.div>
                            )}

                            {/* Topics */}
                            {training.topics && training.topics.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.6 }}
                                    className="glass-card p-6"
                                >
                                    <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                                        <FileText className="w-6 h-6 text-primary-600" />
                                        Temas a Tratar
                                    </h2>
                                    <ul className="space-y-2">
                                        {training.topics.map((topic, index) => (
                                            <li key={index} className="flex items-start gap-2">
                                                <span className="text-primary-600 font-semibold">{index + 1}.</span>
                                                <span className="text-slate-700">{topic}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </motion.div>
                            )}

                            {/* Participants */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.7 }}
                                className="glass-card p-6"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                        <Users className="w-6 h-6 text-primary-600" />
                                        Participantes ({training.participants.length})
                                    </h2>
                                    <button className="btn-primary inline-flex items-center gap-2">
                                        <UserPlus className="w-5 h-5" />
                                        <span>Agregar</span>
                                    </button>
                                </div>

                                {training.participants.length === 0 ? (
                                    <p className="text-slate-600 text-center py-8">
                                        No hay participantes registrados aún
                                    </p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-slate-200">
                                                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Nombre</th>
                                                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Email</th>
                                                    <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">Asistencia</th>
                                                    <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">Aprobado</th>
                                                    <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">Certificado</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {training.participants.map((participant, index) => (
                                                    <tr key={participant.id} className="border-b border-slate-100 hover:bg-slate-50">
                                                        <td className="py-3 px-4">
                                                            <div>
                                                                <p className="font-medium text-slate-900">{participant.name}</p>
                                                                {participant.position && (
                                                                    <p className="text-sm text-slate-500">{participant.position}</p>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-slate-600">{participant.email}</td>
                                                        <td className="py-3 px-4 text-center">
                                                            {participant.attended ? (
                                                                <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto" />
                                                            ) : (
                                                                <XCircle className="w-5 h-5 text-slate-300 mx-auto" />
                                                            )}
                                                        </td>
                                                        <td className="py-3 px-4 text-center">
                                                            {participant.passed ? (
                                                                <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto" />
                                                            ) : (
                                                                <XCircle className="w-5 h-5 text-slate-300 mx-auto" />
                                                            )}
                                                        </td>
                                                        <td className="py-3 px-4 text-center">
                                                            {participant.certificateIssued ? (
                                                                <Award className="w-5 h-5 text-orange-600 mx-auto" />
                                                            ) : (
                                                                <XCircle className="w-5 h-5 text-slate-300 mx-auto" />
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </motion.div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-6">
                            {/* Category */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="glass-card p-6"
                            >
                                <h3 className="text-sm font-semibold text-slate-600 mb-2">Categoría</h3>
                                <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 rounded-lg text-sm font-medium">
                                    {getCategoryLabel(training.category)}
                                </span>
                            </motion.div>

                            {/* Target Audience */}
                            {training.targetAudience && training.targetAudience.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="glass-card p-6"
                                >
                                    <h3 className="text-sm font-semibold text-slate-600 mb-3">Público Objetivo</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {training.targetAudience.map((audience, index) => (
                                            <span
                                                key={index}
                                                className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm"
                                            >
                                                {audience}
                                            </span>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {/* Stats */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 }}
                                className="glass-card p-6"
                            >
                                <h3 className="text-sm font-semibold text-slate-600 mb-4">Estadísticas</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-slate-600">Asistencia</span>
                                        <span className="font-semibold text-slate-900">
                                            {training.participants.length > 0
                                                ? `${Math.round((attendedCount / training.participants.length) * 100)}%`
                                                : '0%'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-slate-600">Aprobados</span>
                                        <span className="font-semibold text-slate-900">
                                            {training.participants.length > 0
                                                ? `${Math.round((passedCount / training.participants.length) * 100)}%`
                                                : '0%'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-slate-600">Certificados</span>
                                        <span className="font-semibold text-slate-900">
                                            {certificatesIssuedCount} / {training.participants.length}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Virtual Link */}
                            {training.virtualLink && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.7 }}
                                    className="glass-card p-6"
                                >
                                    <h3 className="text-sm font-semibold text-slate-600 mb-3">Enlace Virtual</h3>
                                    <a
                                        href={training.virtualLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn-primary w-full inline-flex items-center justify-center gap-2"
                                    >
                                        <Video className="w-5 h-5" />
                                        <span>Acceder al Video</span>
                                    </a>
                                </motion.div>
                            )}

                            {/* Actions */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.8 }}
                                className="glass-card p-6"
                            >
                                <h3 className="text-sm font-semibold text-slate-600 mb-3">Acciones</h3>
                                <div className="space-y-2">
                                    <button className="btn-secondary w-full inline-flex items-center justify-center gap-2">
                                        <Download className="w-5 h-5" />
                                        <span>Exportar Lista</span>
                                    </button>
                                    <button
                                        onClick={() => setShowCertificatesModal(true)}
                                        className="btn-secondary w-full inline-flex items-center justify-center gap-2"
                                    >
                                        <Award className="w-5 h-5" />
                                        <span>Generar Certificados</span>
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>

                {/* Delete Confirmation Modal */}
                {showDeleteModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-card p-6 max-w-md w-full"
                        >
                            <div className="flex items-start gap-4 mb-4">
                                <div className="p-3 bg-red-100 rounded-lg">
                                    <Trash2 className="w-6 h-6 text-red-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-1">
                                        Eliminar Capacitación
                                    </h3>
                                    <p className="text-slate-600">
                                        ¿Estás seguro de que deseas eliminar esta capacitación? Esta acción no se puede deshacer.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    className="btn-secondary"
                                    disabled={deleting}
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="btn-primary bg-red-600 hover:bg-red-700"
                                    disabled={deleting}
                                >
                                    {deleting ? 'Eliminando...' : 'Eliminar'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Certificates Modal */}
                {showCertificatesModal && training && (
                    <GenerateCertificatesModal
                        training={training}
                        onClose={() => setShowCertificatesModal(false)}
                        onSuccess={() => {
                            // Reload training data
                            const fetchTraining = async () => {
                                try {
                                    const docRef = doc(db, 'trainings', params.id as string);
                                    const docSnap = await getDoc(docRef);
                                    if (docSnap.exists()) {
                                        const data = docSnap.data();
                                        setTraining({
                                            id: docSnap.id,
                                            ...data,
                                            startDate: data.startDate?.toDate(),
                                            endDate: data.endDate?.toDate(),
                                            createdAt: data.createdAt?.toDate(),
                                            updatedAt: data.updatedAt?.toDate(),
                                        } as Training);
                                    }
                                } catch (error) {
                                    console.error('Error reloading training:', error);
                                }
                            };
                            fetchTraining();
                        }}
                    />
                )}
            </DashboardLayout>
        </ProtectedRoute>
    );
}
