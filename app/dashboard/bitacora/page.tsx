'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { motion } from 'framer-motion';
import {
    Calendar,
    Plus,
    Users,
    CheckCircle2,
    Clock,
    AlertCircle,
    FileText,
    MapPin,
    TrendingUp
} from 'lucide-react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Meeting, MeetingStatus } from '@/types';
import Link from 'next/link';

interface MeetingSummary {
    id: string;
    title: string;
    date: Date;
    time: string;
    location: string;
    attendeesCount: number;
    topicsCount: number;
    nextStepsCount: number;
    status: MeetingStatus;
}

export default function BitacoraPage() {
    const { userProfile } = useAuth();
    const [meetings, setMeetings] = useState<MeetingSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed'>('all');

    useEffect(() => {
        const fetchMeetings = async () => {
            if (!userProfile?.uid) {
                setLoading(false);
                return;
            }

            try {
                const tenantId = userProfile.tenantId || userProfile.uid;
                const q = query(
                    collection(db, 'bitacora_meetings'),
                    where('tenantId', '==', tenantId),
                    orderBy('date', 'desc')
                );

                const snapshot = await getDocs(q);
                const meetingData = snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        title: data.title,
                        date: data.date?.toDate() || new Date(),
                        time: data.time,
                        location: data.location,
                        attendeesCount: data.attendees?.length || 0,
                        topicsCount: data.topics?.length || 0,
                        nextStepsCount: data.nextSteps?.length || 0,
                        status: data.status,
                    } as MeetingSummary;
                });

                setMeetings(meetingData);
            } catch (error) {
                console.error('Error fetching meetings:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMeetings();
    }, [userProfile]);

    const filteredMeetings = meetings.filter(meeting => {
        if (filter === 'all') return true;
        return meeting.status === filter;
    });

    const stats = [
        {
            name: 'Total Reuniones',
            value: meetings.length.toString(),
            icon: Calendar,
            color: 'text-blue-600',
            bg: 'bg-blue-100',
        },
        {
            name: 'Programadas',
            value: meetings.filter(m => m.status === MeetingStatus.SCHEDULED).length.toString(),
            icon: Clock,
            color: 'text-yellow-600',
            bg: 'bg-yellow-100',
        },
        {
            name: 'Completadas',
            value: meetings.filter(m => m.status === MeetingStatus.COMPLETED).length.toString(),
            icon: CheckCircle2,
            color: 'text-green-600',
            bg: 'bg-green-100',
        },
        {
            name: 'Próxima Reunión',
            value: meetings.find(m => m.status === MeetingStatus.SCHEDULED && m.date > new Date())
                ? new Date(meetings.find(m => m.status === MeetingStatus.SCHEDULED && m.date > new Date())!.date).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })
                : 'N/A',
            icon: TrendingUp,
            color: 'text-primary-600',
            bg: 'bg-primary-100',
        },
    ];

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

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-8">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 mb-2">
                                Bitácora de Reuniones
                            </h1>
                            <p className="text-slate-600">
                                Gestiona y documenta tus reuniones de cumplimiento
                            </p>
                        </div>
                        <Link
                            href="/dashboard/bitacora/new"
                            className="btn-primary inline-flex items-center gap-2 justify-center"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Nueva Reunión</span>
                        </Link>
                    </motion.div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                        {stats.map((stat, index) => {
                            const Icon = stat.icon;
                            return (
                                <motion.div
                                    key={stat.name}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="glass-card p-6"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
                                            <Icon className={`w-6 h-6 ${stat.color}`} />
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</p>
                                    <p className="text-sm text-slate-600">{stat.name}</p>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Info Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-6 bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-600"
                    >
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                <FileText className="w-6 h-6 text-red-600" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-slate-900 mb-2">
                                    ¿Qué es la Bitácora de Reuniones?
                                </h3>
                                <p className="text-slate-700 mb-4">
                                    La Bitácora te permite documentar todas las reuniones relacionadas con el cumplimiento
                                    normativo. Registra asistentes, temas tratados, acuerdos y compromisos de manera
                                    estructurada para mantener trazabilidad completa.
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-sm text-slate-700">Registro de asistentes y roles</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-sm text-slate-700">Documentación de acuerdos</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-sm text-slate-700">Seguimiento de compromisos</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <span className="text-sm text-slate-700">Exportación a PDF</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Filters */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all'
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                        >
                            Todas
                        </button>
                        <button
                            onClick={() => setFilter('scheduled')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'scheduled'
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                        >
                            Programadas
                        </button>
                        <button
                            onClick={() => setFilter('completed')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'completed'
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                        >
                            Completadas
                        </button>
                    </div>

                    {/* Meetings List */}
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Reuniones Recientes</h2>

                        {loading ? (
                            <div className="glass-card p-12 text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900 mx-auto mb-4"></div>
                                <p className="text-slate-600">Cargando reuniones...</p>
                            </div>
                        ) : filteredMeetings.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-card p-12 text-center"
                            >
                                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <AlertCircle className="w-10 h-10 text-slate-400" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">
                                    No hay reuniones todavía
                                </h3>
                                <p className="text-slate-600 mb-6">
                                    Comienza creando tu primera reunión de cumplimiento
                                </p>
                                <Link
                                    href="/dashboard/bitacora/new"
                                    className="btn-primary inline-flex items-center gap-2"
                                >
                                    <Plus className="w-5 h-5" />
                                    <span>Crear Primera Reunión</span>
                                </Link>
                            </motion.div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {filteredMeetings.map((meeting, index) => (
                                    <motion.div
                                        key={meeting.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <Link
                                            href={`/dashboard/bitacora/${meeting.id}`}
                                            className="glass-card p-6 hover:shadow-xl transition-all duration-300 block group"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-start gap-4 flex-1">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center flex-shrink-0">
                                                        <Calendar className="w-6 h-6 text-white" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-900 transition-colors mb-1">
                                                            {meeting.title}
                                                        </h3>
                                                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="w-4 h-4" />
                                                                <span>{meeting.date.toLocaleDateString('es-CL')}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Clock className="w-4 h-4" />
                                                                <span>{meeting.time}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <MapPin className="w-4 h-4" />
                                                                <span>{meeting.location}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}
                                                >
                                                    {getStatusLabel(meeting.status)}
                                                </span>
                                            </div>

                                            {/* Metrics */}
                                            <div className="flex items-center gap-6 text-sm text-slate-600">
                                                <div className="flex items-center gap-2">
                                                    <Users className="w-4 h-4" />
                                                    <span>{meeting.attendeesCount} asistentes</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <FileText className="w-4 h-4" />
                                                    <span>{meeting.topicsCount} temas</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    <span>{meeting.nextStepsCount} compromisos</span>
                                                </div>
                                            </div>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
