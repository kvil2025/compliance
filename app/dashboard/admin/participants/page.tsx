'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Training } from '@/types';
import { UserPlus, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function AddParticipantsPage() {
    const { userProfile } = useAuth();
    const [trainings, setTrainings] = useState<Training[]>([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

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

                setTrainings(trainingsData);
            } catch (err) {
                console.error('Error fetching trainings:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTrainings();
    }, [userProfile]);

    const sampleParticipants = [
        {
            id: 'p1',
            name: 'Juan Pérez González',
            email: 'juan.perez@empresa.cl',
            position: 'Gerente de Operaciones',
            department: 'Operaciones',
            attended: true,
            passed: true,
            score: 95,
            certificateIssued: false,
        },
        {
            id: 'p2',
            name: 'María Silva Rojas',
            email: 'maria.silva@empresa.cl',
            position: 'Jefa de RRHH',
            department: 'Recursos Humanos',
            attended: true,
            passed: true,
            score: 88,
            certificateIssued: false,
        },
        {
            id: 'p3',
            name: 'Carlos Muñoz Díaz',
            email: 'carlos.munoz@empresa.cl',
            position: 'Supervisor de Producción',
            department: 'Producción',
            attended: true,
            passed: true,
            score: 92,
            certificateIssued: false,
        },
        {
            id: 'p4',
            name: 'Ana Torres Vera',
            email: 'ana.torres@empresa.cl',
            position: 'Encargada de Cumplimiento',
            department: 'Legal',
            attended: true,
            passed: false,
            score: 65,
            certificateIssued: false,
        },
        {
            id: 'p5',
            name: 'Roberto Sánchez López',
            email: 'roberto.sanchez@empresa.cl',
            position: 'Analista de Seguridad',
            department: 'Seguridad',
            attended: false,
            passed: false,
            certificateIssued: false,
        },
    ];

    const handleAddParticipants = async () => {
        if (trainings.length === 0) {
            setError('No hay capacitaciones disponibles');
            return;
        }

        setAdding(true);
        setError(null);
        setSuccess(false);

        try {
            // Add participants to each training
            for (const training of trainings) {
                await updateDoc(doc(db, 'trainings', training.id), {
                    participants: sampleParticipants,
                });
            }

            setSuccess(true);
        } catch (err: any) {
            console.error('Error adding participants:', err);
            setError(err.message || 'Error al agregar participantes');
        } finally {
            setAdding(false);
        }
    };

    if (loading) {
        return (
            <ProtectedRoute>
                <DashboardLayout>
                    <div className="flex items-center justify-center min-h-[60vh]">
                        <div className="text-center">
                            <Loader2 className="w-12 h-12 animate-spin text-primary-600 mx-auto mb-4" />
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
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="text-center">
                        <UserPlus className="w-16 h-16 text-primary-600 mx-auto mb-4" />
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">
                            Agregar Participantes de Prueba
                        </h1>
                        <p className="text-slate-600">
                            Agrega 5 participantes de ejemplo a todas las capacitaciones
                        </p>
                    </div>

                    {/* Info Card */}
                    <div className="glass-card p-6">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">
                            👥 Participantes que se agregarán:
                        </h2>
                        <div className="space-y-3">
                            {sampleParticipants.map((participant, index) => (
                                <div
                                    key={participant.id}
                                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                                >
                                    <div>
                                        <p className="font-medium text-slate-900">
                                            {participant.name}
                                        </p>
                                        <p className="text-sm text-slate-600">
                                            {participant.position} - {participant.email}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm">
                                        <span
                                            className={`px-2 py-1 rounded ${participant.attended
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-slate-200 text-slate-600'
                                                }`}
                                        >
                                            {participant.attended ? 'Asistió' : 'No asistió'}
                                        </span>
                                        <span
                                            className={`px-2 py-1 rounded ${participant.passed
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-slate-200 text-slate-600'
                                                }`}
                                        >
                                            {participant.passed
                                                ? `Aprobó (${participant.score}%)`
                                                : participant.attended
                                                    ? `Reprobó (${participant.score}%)`
                                                    : 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Trainings Info */}
                    <div className="glass-card p-6">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">
                            📚 Capacitaciones encontradas:
                        </h2>
                        <p className="text-slate-600">
                            Se agregarán los participantes a{' '}
                            <span className="font-semibold">{trainings.length}</span>{' '}
                            capacitación(es)
                        </p>
                    </div>

                    {/* Action Button */}
                    <div className="glass-card p-6">
                        <button
                            onClick={handleAddParticipants}
                            disabled={adding || success || trainings.length === 0}
                            className="w-full btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {adding ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Agregando participantes...</span>
                                </>
                            ) : success ? (
                                <>
                                    <CheckCircle2 className="w-5 h-5" />
                                    <span>¡Participantes agregados exitosamente!</span>
                                </>
                            ) : (
                                <>
                                    <UserPlus className="w-5 h-5" />
                                    <span>Agregar Participantes a Todas las Capacitaciones</span>
                                </>
                            )}
                        </button>

                        {error && (
                            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-medium text-red-900">Error</p>
                                    <p className="text-sm text-red-700">{error}</p>
                                </div>
                            </div>
                        )}

                        {success && (
                            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-medium text-green-900">¡Éxito!</p>
                                    <p className="text-sm text-green-700">
                                        Los participantes se agregaron correctamente a todas las
                                        capacitaciones.
                                    </p>
                                    <a
                                        href="/dashboard/academia"
                                        className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block"
                                    >
                                        Ver capacitaciones →
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Warning */}
                    <div className="glass-card p-4 bg-yellow-50 border border-yellow-200">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-yellow-800">
                                <p className="font-medium">Nota importante:</p>
                                <p>
                                    Esta acción agregará los mismos 5 participantes a TODAS las
                                    capacitaciones existentes. Algunos participantes tienen el estado
                                    "aprobado" para que puedas probar la generación de certificados.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
