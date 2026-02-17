'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { motion } from 'framer-motion';
import {
    GraduationCap,
    Plus,
    Calendar,
    Users,
    Award,
    TrendingUp,
    Clock,
    MapPin,
    Video,
    Search,
    Filter,
} from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Training, TrainingStatus, TrainingModality, ComplianceCategory } from '@/types';
import Link from 'next/link';

export default function AcademiaPage() {
    const { userProfile } = useAuth();
    const [trainings, setTrainings] = useState<Training[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<TrainingStatus | 'all'>('all');
    const [filterCategory, setFilterCategory] = useState<ComplianceCategory | 'all'>('all');

    // Stats
    const [stats, setStats] = useState({
        total: 0,
        scheduled: 0,
        inProgress: 0,
        completed: 0,
        totalParticipants: 0,
        certificatesIssued: 0,
    });

    useEffect(() => {
        const fetchTrainings = async () => {
            if (!userProfile?.uid) return;

            try {
                const tenantId = userProfile.tenantId || userProfile.uid;
                const q = query(
                    collection(db, 'trainings'),
                    where('tenantId', '==', tenantId)
                );

                const querySnapshot = await getDocs(q);
                const trainingsData = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                    startDate: doc.data().startDate?.toDate(),
                    endDate: doc.data().endDate?.toDate(),
                    createdAt: doc.data().createdAt?.toDate(),
                    updatedAt: doc.data().updatedAt?.toDate(),
                })) as Training[];

                // Sort by startDate descending (most recent first)
                trainingsData.sort((a, b) => b.startDate.getTime() - a.startDate.getTime());

                setTrainings(trainingsData);

                // Calculate stats
                const scheduled = trainingsData.filter(t => t.status === TrainingStatus.SCHEDULED).length;
                const inProgress = trainingsData.filter(t => t.status === TrainingStatus.IN_PROGRESS).length;
                const completed = trainingsData.filter(t => t.status === TrainingStatus.COMPLETED).length;
                const totalParticipants = trainingsData.reduce((sum, t) => sum + t.participants.length, 0);
                const certificatesIssued = trainingsData.reduce((sum, t) =>
                    sum + t.participants.filter(p => p.certificateIssued).length, 0
                );

                setStats({
                    total: trainingsData.length,
                    scheduled,
                    inProgress,
                    completed,
                    totalParticipants,
                    certificatesIssued,
                });
            } catch (error) {
                console.error('Error fetching trainings:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTrainings();
    }, [userProfile]);

    // Filter trainings
    const filteredTrainings = trainings.filter(training => {
        const matchesSearch = training.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            training.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || training.status === filterStatus;
        const matchesCategory = filterCategory === 'all' || training.category === filterCategory;
        return matchesSearch && matchesStatus && matchesCategory;
    });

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

    const getModalityIcon = (modality: TrainingModality) => {
        if (modality === TrainingModality.VIRTUAL) return <Video className="w-4 h-4" />;
        if (modality === TrainingModality.IN_PERSON) return <MapPin className="w-4 h-4" />;
        return <Users className="w-4 h-4" />;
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
                            <p className="text-slate-600">Cargando capacitaciones...</p>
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
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                                <GraduationCap className="w-8 h-8 text-primary-600" />
                                Academia
                            </h1>
                            <p className="text-slate-600 mt-1">
                                Gestiona capacitaciones y certificaciones de cumplimiento
                            </p>
                        </div>
                        <Link
                            href="/dashboard/academia/new"
                            className="btn-primary inline-flex items-center gap-2"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Nueva Capacitación</span>
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600">Total</p>
                                    <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                                </div>
                                <div className="p-3 bg-primary-100 rounded-lg">
                                    <GraduationCap className="w-6 h-6 text-primary-600" />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600">Programadas</p>
                                    <p className="text-2xl font-bold text-blue-600">{stats.scheduled}</p>
                                </div>
                                <div className="p-3 bg-blue-100 rounded-lg">
                                    <Calendar className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600">En Curso</p>
                                    <p className="text-2xl font-bold text-yellow-600">{stats.inProgress}</p>
                                </div>
                                <div className="p-3 bg-yellow-100 rounded-lg">
                                    <TrendingUp className="w-6 h-6 text-yellow-600" />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600">Completadas</p>
                                    <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                                </div>
                                <div className="p-3 bg-green-100 rounded-lg">
                                    <Award className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600">Participantes</p>
                                    <p className="text-2xl font-bold text-purple-600">{stats.totalParticipants}</p>
                                </div>
                                <div className="p-3 bg-purple-100 rounded-lg">
                                    <Users className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600">Certificados</p>
                                    <p className="text-2xl font-bold text-orange-600">{stats.certificatesIssued}</p>
                                </div>
                                <div className="p-3 bg-orange-100 rounded-lg">
                                    <Award className="w-6 h-6 text-orange-600" />
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Filters */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="glass-card p-6"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Buscar capacitaciones..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="input-field pl-10"
                                />
                            </div>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as TrainingStatus | 'all')}
                                className="input-field"
                            >
                                <option value="all">Todos los estados</option>
                                <option value={TrainingStatus.SCHEDULED}>Programadas</option>
                                <option value={TrainingStatus.IN_PROGRESS}>En Curso</option>
                                <option value={TrainingStatus.COMPLETED}>Completadas</option>
                                <option value={TrainingStatus.CANCELLED}>Canceladas</option>
                            </select>
                            <select
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value as ComplianceCategory | 'all')}
                                className="input-field"
                            >
                                <option value="all">Todas las categorías</option>
                                <option value={ComplianceCategory.PENAL}>Cumplimiento Penal</option>
                                <option value={ComplianceCategory.LABORAL}>Cumplimiento Laboral</option>
                                <option value={ComplianceCategory.MEDIOAMBIENTAL}>Cumplimiento Ambiental</option>
                                <option value={ComplianceCategory.SEGURIDAD}>Seguridad y Salud Ocupacional</option>
                            </select>
                        </div>
                    </motion.div>

                    {/* Trainings List */}
                    <div className="space-y-4">
                        {filteredTrainings.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="glass-card p-12 text-center"
                            >
                                <GraduationCap className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                    No hay capacitaciones
                                </h3>
                                <p className="text-slate-600 mb-6">
                                    {searchTerm || filterStatus !== 'all' || filterCategory !== 'all'
                                        ? 'No se encontraron capacitaciones con los filtros aplicados.'
                                        : 'Comienza creando tu primera capacitación.'}
                                </p>
                                {!searchTerm && filterStatus === 'all' && filterCategory === 'all' && (
                                    <Link
                                        href="/dashboard/academia/new"
                                        className="btn-primary inline-flex items-center gap-2"
                                    >
                                        <Plus className="w-5 h-5" />
                                        <span>Nueva Capacitación</span>
                                    </Link>
                                )}
                            </motion.div>
                        ) : (
                            filteredTrainings.map((training, index) => (
                                <motion.div
                                    key={training.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.7 + index * 0.05 }}
                                >
                                    <Link href={`/dashboard/academia/${training.id}`}>
                                        <div className="glass-card p-6 hover:shadow-lg transition-all cursor-pointer">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <h3 className="text-xl font-bold text-slate-900">
                                                            {training.title}
                                                        </h3>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(training.status)}`}>
                                                            {getStatusLabel(training.status)}
                                                        </span>
                                                    </div>
                                                    <p className="text-slate-600 line-clamp-2">{training.description}</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <Calendar className="w-4 h-4" />
                                                    <span>{training.startDate.toLocaleDateString('es-CL')}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{training.duration} min</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    {getModalityIcon(training.modality)}
                                                    <span>
                                                        {training.modality === TrainingModality.IN_PERSON ? 'Presencial' :
                                                            training.modality === TrainingModality.VIRTUAL ? 'Virtual' : 'Híbrido'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <Users className="w-4 h-4" />
                                                    <span>{training.participants.length} participantes</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded">
                                                    {getCategoryLabel(training.category)}
                                                </span>
                                                <span className="text-sm text-slate-600">
                                                    Instructor: {training.instructor}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
