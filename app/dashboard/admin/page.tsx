'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/components/DashboardLayout';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ComplianceCategory, TrainingType, TrainingModality, TrainingStatus } from '@/types';
import { Database, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function SeedDataPage() {
    const { userProfile } = useAuth();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [progress, setProgress] = useState({ current: 0, total: 12 });

    const trainingsData = [
        // CUMPLIMIENTO PENAL
        {
            title: "Introducción a la Ley 20.393: Responsabilidad Penal de las Personas Jurídicas",
            description: "Comprende el marco legal de la Ley 20.393, identifica los delitos que aplican a las empresas y conoce las consecuencias de no cumplir.",
            category: ComplianceCategory.PENAL,
            type: TrainingType.INDUCTION,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-03-15T10:00:00"),
            duration: 45,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "María González Pérez",
            instructorEmail: "maria.gonzalez@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["Gerencia", "Jefaturas", "Todo el personal"],
            maxParticipants: 50,
            participants: [],
            objectives: [
                "Comprender el marco legal de la Ley 20.393",
                "Identificar los delitos que aplican a las empresas",
                "Conocer las consecuencias de no cumplir",
                "Entender el rol del Modelo de Prevención de Delitos (MPD)"
            ],
            topics: [
                "Historia y contexto de la ley",
                "Delitos base: cohecho, lavado de activos, financiamiento del terrorismo",
                "Sanciones y multas",
                "Beneficios de implementar un MPD certificado",
                "Casos reales en Chile"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        },
        {
            title: "Modelo de Prevención de Delitos: Implementación Práctica",
            description: "Diseña e implementa un MPD efectivo, identifica riesgos penales en la organización y prepárate para la certificación.",
            category: ComplianceCategory.PENAL,
            type: TrainingType.SPECIALIZED,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-03-22T14:00:00"),
            duration: 60,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Carlos Ramírez Silva",
            instructorEmail: "carlos.ramirez@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["Encargado de Cumplimiento", "Gerencia", "RRHH"],
            maxParticipants: 30,
            participants: [],
            objectives: [
                "Diseñar e implementar un MPD efectivo",
                "Identificar riesgos penales en la organización",
                "Establecer controles y procedimientos",
                "Prepararse para la certificación"
            ],
            topics: [
                "Los 4 pilares del MPD",
                "Matriz de riesgos penales",
                "Canal de denuncias efectivo",
                "Capacitación obligatoria",
                "Proceso de certificación ante la UAF"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        },
        {
            title: "Canal de Denuncias y Protección de Denunciantes",
            description: "Implementa un canal de denuncias conforme a la ley, protege a los denunciantes e investiga denuncias de forma efectiva.",
            category: ComplianceCategory.PENAL,
            type: TrainingType.REFRESHER,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-04-05T11:00:00"),
            duration: 30,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Patricia Morales Díaz",
            instructorEmail: "patricia.morales@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["RRHH", "Gerencia", "Encargado de Cumplimiento"],
            maxParticipants: 40,
            participants: [],
            objectives: [
                "Implementar un canal de denuncias conforme a la ley",
                "Proteger a los denunciantes",
                "Investigar denuncias de forma efectiva",
                "Documentar correctamente"
            ],
            topics: [
                "Ley 21.643 de protección de denunciantes",
                "Requisitos del canal de denuncias",
                "Anonimato y confidencialidad",
                "Proceso de investigación",
                "Sanciones por represalias"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        },

        // CUMPLIMIENTO LABORAL
        {
            title: "Derechos Fundamentales en el Trabajo",
            description: "Conoce los derechos laborales fundamentales, previene discriminación y acoso laboral, y promueve ambientes de trabajo dignos.",
            category: ComplianceCategory.LABORAL,
            type: TrainingType.INDUCTION,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-03-18T09:00:00"),
            duration: 45,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Andrea Fuentes López",
            instructorEmail: "andrea.fuentes@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["Todo el personal"],
            maxParticipants: 100,
            participants: [],
            objectives: [
                "Conocer los derechos laborales fundamentales",
                "Prevenir discriminación y acoso laboral",
                "Promover ambientes de trabajo dignos",
                "Cumplir con la normativa vigente"
            ],
            topics: [
                "Código del Trabajo: derechos básicos",
                "No discriminación (Ley Zamudio)",
                "Acoso laboral y sexual (Ley 20.607)",
                "Igualdad de remuneraciones",
                "Conciliación trabajo-familia"
            ],
            materials: [],
            status: TrainingStatus.IN_PROGRESS,
            certificateIssued: false
        },
        {
            title: "Prevención de Acoso Laboral y Sexual",
            description: "Identifica conductas de acoso, implementa protocolos de prevención e investiga denuncias correctamente.",
            category: ComplianceCategory.LABORAL,
            type: TrainingType.SPECIALIZED,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-03-25T15:00:00"),
            duration: 50,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Roberto Sánchez Muñoz",
            instructorEmail: "roberto.sanchez@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["RRHH", "Jefaturas", "Todo el personal"],
            maxParticipants: 60,
            participants: [],
            objectives: [
                "Identificar conductas de acoso",
                "Implementar protocolos de prevención",
                "Investigar denuncias correctamente",
                "Sancionar conductas inapropiadas"
            ],
            topics: [
                "Definición legal de acoso laboral y sexual",
                "Tipos de acoso y ejemplos",
                "Obligaciones del empleador",
                "Protocolo de investigación",
                "Medidas preventivas",
                "Casos prácticos"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        },
        {
            title: "Gestión de Jornada Laboral y Horas Extras",
            description: "Cumple con límites de jornada laboral, gestiona horas extras correctamente e implementa sistemas de control.",
            category: ComplianceCategory.LABORAL,
            type: TrainingType.SPECIALIZED,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-04-08T10:00:00"),
            duration: 40,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Claudia Torres Vera",
            instructorEmail: "claudia.torres@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["RRHH", "Jefaturas", "Operaciones"],
            maxParticipants: 40,
            participants: [],
            objectives: [
                "Cumplir con límites de jornada laboral",
                "Gestionar horas extras correctamente",
                "Implementar sistemas de control",
                "Evitar multas de la Dirección del Trabajo"
            ],
            topics: [
                "Jornada ordinaria: 45 horas semanales",
                "Horas extraordinarias: límites y pago",
                "Descansos obligatorios",
                "Registro de asistencia (Ley 21.327)",
                "Fiscalización de la DT"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        },

        // CUMPLIMIENTO AMBIENTAL
        {
            title: "Introducción a la Normativa Ambiental Chilena",
            description: "Comprende el marco regulatorio ambiental, identifica obligaciones y conoce los organismos fiscalizadores.",
            category: ComplianceCategory.MEDIOAMBIENTAL,
            type: TrainingType.INDUCTION,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-03-20T11:00:00"),
            duration: 45,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Jorge Valdés Rojas",
            instructorEmail: "jorge.valdes@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["Gerencia", "Operaciones", "Jefaturas"],
            maxParticipants: 50,
            participants: [],
            objectives: [
                "Comprender el marco regulatorio ambiental",
                "Identificar obligaciones ambientales de la empresa",
                "Conocer los organismos fiscalizadores",
                "Prevenir sanciones ambientales"
            ],
            topics: [
                "Ley 19.300 de Bases del Medio Ambiente",
                "Superintendencia del Medio Ambiente (SMA)",
                "Evaluación de Impacto Ambiental (SEIA)",
                "Normas de emisión y calidad",
                "Sanciones y multas ambientales"
            ],
            materials: [],
            status: TrainingStatus.COMPLETED,
            completionRate: 100,
            certificateIssued: true
        },
        {
            title: "Gestión de Residuos y Economía Circular",
            description: "Implementa gestión correcta de residuos, cumple con la Ley REP y aplica principios de economía circular.",
            category: ComplianceCategory.MEDIOAMBIENTAL,
            type: TrainingType.SPECIALIZED,
            modality: TrainingModality.HYBRID,
            startDate: new Date("2026-03-27T14:00:00"),
            duration: 50,
            location: "Sala de Capacitaciones - Oficina Central",
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Daniela Contreras Pino",
            instructorEmail: "daniela.contreras@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["Operaciones", "Producción", "Logística"],
            maxParticipants: 35,
            participants: [],
            objectives: [
                "Implementar gestión correcta de residuos",
                "Cumplir con la Ley REP",
                "Aplicar principios de economía circular",
                "Reducir impacto ambiental"
            ],
            topics: [
                "Ley 20.920 de Responsabilidad Extendida del Productor (REP)",
                "Clasificación de residuos",
                "Almacenamiento y transporte",
                "Declaración de residuos (RETC)",
                "Economía circular: reducir, reutilizar, reciclar"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        },
        {
            title: "Cambio Climático y Huella de Carbono Empresarial",
            description: "Comprende el impacto del cambio climático, calcula la huella de carbono e implementa estrategias de reducción.",
            category: ComplianceCategory.MEDIOAMBIENTAL,
            type: TrainingType.CERTIFICATION,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-04-10T16:00:00"),
            duration: 40,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Felipe Navarro Castro",
            instructorEmail: "felipe.navarro@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["Gerencia", "Sustentabilidad", "Operaciones"],
            maxParticipants: 30,
            participants: [],
            objectives: [
                "Comprender el impacto del cambio climático",
                "Calcular la huella de carbono",
                "Implementar estrategias de reducción",
                "Reportar emisiones correctamente"
            ],
            topics: [
                "Marco legal: Ley de Cambio Climático",
                "Huella de carbono: alcances 1, 2 y 3",
                "Metodologías de cálculo",
                "Estrategias de mitigación",
                "Reporte de emisiones (HuellaChile)"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        },

        // SEGURIDAD Y SALUD OCUPACIONAL
        {
            title: "Ley 16.744: Sistema de Seguridad Social en Accidentes del Trabajo",
            description: "Comprende el sistema de seguridad social, previene accidentes del trabajo y gestiona enfermedades profesionales.",
            category: ComplianceCategory.SEGURIDAD,
            type: TrainingType.INDUCTION,
            modality: TrainingModality.VIRTUAL,
            startDate: new Date("2026-03-12T09:00:00"),
            duration: 45,
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Rodrigo Espinoza Muñoz",
            instructorEmail: "rodrigo.espinoza@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["Todo el personal"],
            maxParticipants: 80,
            participants: [],
            objectives: [
                "Comprender el sistema de seguridad social",
                "Prevenir accidentes del trabajo",
                "Gestionar enfermedades profesionales",
                "Cumplir con obligaciones del empleador"
            ],
            topics: [
                "Ley 16.744: cobertura y beneficios",
                "Accidentes del trabajo y trayecto",
                "Enfermedades profesionales",
                "Organismos administradores (mutualidades)",
                "DIAT: Denuncia Individual de Accidente del Trabajo"
            ],
            materials: [],
            status: TrainingStatus.COMPLETED,
            completionRate: 95,
            certificateIssued: true
        },
        {
            title: "Identificación de Peligros y Evaluación de Riesgos (IPER)",
            description: "Identifica peligros en el lugar de trabajo, evalúa y controla riesgos e implementa medidas preventivas.",
            category: ComplianceCategory.SEGURIDAD,
            type: TrainingType.SPECIALIZED,
            modality: TrainingModality.IN_PERSON,
            startDate: new Date("2026-03-28T10:00:00"),
            duration: 60,
            location: "Centro de Capacitación - Planta Industrial",
            instructor: "Mónica Reyes Soto",
            instructorEmail: "monica.reyes@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["Operaciones", "Supervisores", "Comité Paritario"],
            maxParticipants: 25,
            participants: [],
            objectives: [
                "Identificar peligros en el lugar de trabajo",
                "Evaluar y controlar riesgos",
                "Implementar medidas preventivas",
                "Crear una cultura de seguridad"
            ],
            topics: [
                "Metodología IPER",
                "Tipos de peligros (físicos, químicos, biológicos, ergonómicos)",
                "Matriz de riesgos",
                "Jerarquía de controles",
                "Procedimientos de trabajo seguro",
                "Elementos de protección personal (EPP)"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        },
        {
            title: "Protocolo de Vigilancia de Riesgos Psicosociales",
            description: "Identifica factores de riesgo psicosocial, implementa el protocolo MINSAL y promueve bienestar laboral.",
            category: ComplianceCategory.SEGURIDAD,
            type: TrainingType.WORKSHOP,
            modality: TrainingModality.HYBRID,
            startDate: new Date("2026-04-12T14:00:00"),
            duration: 50,
            location: "Auditorio Principal",
            virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            instructor: "Valentina Campos Herrera",
            instructorEmail: "valentina.campos@compliancepro.cl",
            instructorOrganization: "Compliance Pro",
            targetAudience: ["RRHH", "Jefaturas", "Comité Paritario"],
            maxParticipants: 40,
            participants: [],
            objectives: [
                "Identificar factores de riesgo psicosocial",
                "Implementar el protocolo MINSAL",
                "Evaluar y gestionar riesgos",
                "Promover bienestar laboral"
            ],
            topics: [
                "Protocolo de Vigilancia de Riesgos Psicosociales (MINSAL)",
                "Factores de riesgo: carga de trabajo, autonomía, relaciones",
                "Cuestionario SUSESO/ISTAS 21",
                "Niveles de riesgo y medidas correctivas",
                "Salud mental en el trabajo"
            ],
            materials: [],
            status: TrainingStatus.SCHEDULED,
            certificateIssued: false
        }
    ];

    const handleSeedData = async () => {
        if (!userProfile?.uid) {
            setError('No se pudo identificar tu usuario');
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(false);
        setProgress({ current: 0, total: 12 });

        try {
            const tenantId = userProfile.tenantId || userProfile.uid;
            const createdBy = userProfile.uid;

            for (let i = 0; i < trainingsData.length; i++) {
                const training = trainingsData[i];

                const trainingData = {
                    ...training,
                    tenantId,
                    createdBy,
                    startDate: Timestamp.fromDate(training.startDate),
                    createdAt: Timestamp.now(),
                    updatedAt: Timestamp.now(),
                };

                await addDoc(collection(db, 'trainings'), trainingData);
                setProgress({ current: i + 1, total: 12 });
            }

            setSuccess(true);
        } catch (err: any) {
            console.error('Error seeding trainings:', err);
            setError(err.message || 'Error al agregar las capacitaciones');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="text-center">
                        <Database className="w-16 h-16 text-primary-600 mx-auto mb-4" />
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">
                            Poblar Base de Datos
                        </h1>
                        <p className="text-slate-600">
                            Agrega las 12 capacitaciones de ejemplo al sistema
                        </p>
                    </div>

                    {/* Info Card */}
                    <div className="glass-card p-6">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">
                            📚 Capacitaciones que se agregarán:
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">🔴 Cumplimiento Penal (3)</h3>
                                <ul className="text-sm text-slate-600 space-y-1">
                                    <li>• Ley 20.393</li>
                                    <li>• Modelo de Prevención de Delitos</li>
                                    <li>• Canal de Denuncias</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">💼 Cumplimiento Laboral (3)</h3>
                                <ul className="text-sm text-slate-600 space-y-1">
                                    <li>• Derechos Fundamentales</li>
                                    <li>• Prevención de Acoso</li>
                                    <li>• Gestión de Jornada Laboral</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">🌱 Cumplimiento Ambiental (3)</h3>
                                <ul className="text-sm text-slate-600 space-y-1">
                                    <li>• Normativa Ambiental</li>
                                    <li>• Gestión de Residuos</li>
                                    <li>• Huella de Carbono</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">⚠️ Seguridad y Salud (3)</h3>
                                <ul className="text-sm text-slate-600 space-y-1">
                                    <li>• Ley 16.744</li>
                                    <li>• Identificación de Peligros (IPER)</li>
                                    <li>• Riesgos Psicosociales</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="glass-card p-6">
                        <button
                            onClick={handleSeedData}
                            disabled={loading || success}
                            className="w-full btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Agregando {progress.current}/{progress.total}...</span>
                                </>
                            ) : success ? (
                                <>
                                    <CheckCircle2 className="w-5 h-5" />
                                    <span>¡Capacitaciones agregadas exitosamente!</span>
                                </>
                            ) : (
                                <>
                                    <Database className="w-5 h-5" />
                                    <span>Agregar 12 Capacitaciones</span>
                                </>
                            )}
                        </button>

                        {loading && (
                            <div className="mt-4">
                                <div className="w-full bg-slate-200 rounded-full h-2">
                                    <div
                                        className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                                        style={{ width: `${(progress.current / progress.total) * 100}%` }}
                                    ></div>
                                </div>
                                <p className="text-sm text-slate-600 text-center mt-2">
                                    {progress.current} de {progress.total} capacitaciones agregadas
                                </p>
                            </div>
                        )}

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
                                        Las 12 capacitaciones se agregaron correctamente a la base de datos.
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
                                    Esta acción agregará 12 capacitaciones de ejemplo a tu base de datos.
                                    Solo ejecuta esto una vez para evitar duplicados.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
