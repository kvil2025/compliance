import { ComplianceCategory, Priority } from '@/types';

export interface ChecklistQuestion {
    id: string;
    category: ComplianceCategory;
    question: string;
    description: string;
    priority: Priority;
}

export const ONBOARDING_QUESTIONS: ChecklistQuestion[] = [
    // PENAL
    {
        id: 'penal-1',
        category: ComplianceCategory.PENAL,
        question: '¿Existe un Modelo de Prevención de Delitos implementado?',
        description: 'Según Ley 20.393, debe existir un sistema de prevención de delitos',
        priority: Priority.HIGH,
    },
    {
        id: 'penal-2',
        category: ComplianceCategory.PENAL,
        question: '¿Se ha designado un Encargado de Prevención de Delitos?',
        description: 'Persona responsable de supervisar el cumplimiento del modelo',
        priority: Priority.HIGH,
    },
    {
        id: 'penal-3',
        category: ComplianceCategory.PENAL,
        question: '¿Existen protocolos de prevención de lavado de activos?',
        description: 'Procedimientos para detectar y prevenir operaciones sospechosas',
        priority: Priority.HIGH,
    },
    {
        id: 'penal-4',
        category: ComplianceCategory.PENAL,
        question: '¿Se realizan capacitaciones sobre prevención de delitos?',
        description: 'Formación periódica al personal sobre responsabilidad penal',
        priority: Priority.MEDIUM,
    },
    {
        id: 'penal-5',
        category: ComplianceCategory.PENAL,
        question: '¿Existe un canal de denuncias anónimo?',
        description: 'Sistema para reportar irregularidades de forma confidencial',
        priority: Priority.HIGH,
    },

    // LABORAL
    {
        id: 'laboral-1',
        category: ComplianceCategory.LABORAL,
        question: '¿Todos los trabajadores tienen contrato de trabajo vigente?',
        description: 'Contratos firmados y actualizados según Código del Trabajo',
        priority: Priority.HIGH,
    },
    {
        id: 'laboral-2',
        category: ComplianceCategory.LABORAL,
        question: '¿Se cumplen las jornadas laborales establecidas por ley?',
        description: 'Máximo 45 horas semanales y registro de asistencia',
        priority: Priority.HIGH,
    },
    {
        id: 'laboral-3',
        category: ComplianceCategory.LABORAL,
        question: '¿Existe un Reglamento Interno de Orden, Higiene y Seguridad?',
        description: 'Obligatorio para empresas con 10 o más trabajadores',
        priority: Priority.HIGH,
    },
    {
        id: 'laboral-4',
        category: ComplianceCategory.LABORAL,
        question: '¿Se pagan las cotizaciones previsionales al día?',
        description: 'AFP, Salud, Seguro de Cesantía y Accidentes del Trabajo',
        priority: Priority.HIGH,
    },
    {
        id: 'laboral-5',
        category: ComplianceCategory.LABORAL,
        question: '¿Existe protocolo de prevención de acoso laboral y sexual?',
        description: 'Según Ley 20.607 y modificaciones',
        priority: Priority.HIGH,
    },
    {
        id: 'laboral-6',
        category: ComplianceCategory.LABORAL,
        question: '¿Se entregan las liquidaciones de sueldo oportunamente?',
        description: 'Entrega mensual de comprobante de pago',
        priority: Priority.MEDIUM,
    },

    // SEGURIDAD
    {
        id: 'seguridad-1',
        category: ComplianceCategory.SEGURIDAD,
        question: '¿Existe un Comité Paritario de Higiene y Seguridad?',
        description: 'Obligatorio para empresas con 25 o más trabajadores',
        priority: Priority.HIGH,
    },
    {
        id: 'seguridad-2',
        category: ComplianceCategory.SEGURIDAD,
        question: '¿Se realizan capacitaciones de seguridad periódicas?',
        description: 'Formación en prevención de riesgos y uso de EPP',
        priority: Priority.HIGH,
    },
    {
        id: 'seguridad-3',
        category: ComplianceCategory.SEGURIDAD,
        question: '¿Existen protocolos de emergencia y evacuación?',
        description: 'Planes de acción ante incendios, sismos u otras emergencias',
        priority: Priority.HIGH,
    },
    {
        id: 'seguridad-4',
        category: ComplianceCategory.SEGURIDAD,
        question: '¿Se entregan elementos de protección personal (EPP)?',
        description: 'Equipos necesarios según riesgos del puesto de trabajo',
        priority: Priority.HIGH,
    },
    {
        id: 'seguridad-5',
        category: ComplianceCategory.SEGURIDAD,
        question: '¿Se investigan y registran los accidentes laborales?',
        description: 'Investigación de causas y medidas correctivas',
        priority: Priority.MEDIUM,
    },
    {
        id: 'seguridad-6',
        category: ComplianceCategory.SEGURIDAD,
        question: '¿Existe un plan de vigilancia de salud ocupacional?',
        description: 'Exámenes médicos preventivos según riesgos',
        priority: Priority.MEDIUM,
    },

    // MEDIOAMBIENTAL
    {
        id: 'medioambiental-1',
        category: ComplianceCategory.MEDIOAMBIENTAL,
        question: '¿Se cuenta con permisos ambientales vigentes?',
        description: 'Resoluciones de Calificación Ambiental si aplica',
        priority: Priority.HIGH,
    },
    {
        id: 'medioambiental-2',
        category: ComplianceCategory.MEDIOAMBIENTAL,
        question: '¿Existe un plan de manejo de residuos?',
        description: 'Clasificación, almacenamiento y disposición de residuos',
        priority: Priority.MEDIUM,
    },
    {
        id: 'medioambiental-3',
        category: ComplianceCategory.MEDIOAMBIENTAL,
        question: '¿Se monitorean las emisiones y descargas?',
        description: 'Control de emisiones atmosféricas y descargas líquidas',
        priority: Priority.MEDIUM,
    },
    {
        id: 'medioambiental-4',
        category: ComplianceCategory.MEDIOAMBIENTAL,
        question: '¿Existe un plan de emergencia ambiental?',
        description: 'Procedimientos ante derrames, fugas o incidentes',
        priority: Priority.MEDIUM,
    },
    {
        id: 'medioambiental-5',
        category: ComplianceCategory.MEDIOAMBIENTAL,
        question: '¿Se capacita al personal en temas ambientales?',
        description: 'Formación en manejo de sustancias y prevención',
        priority: Priority.LOW,
    },
];

export const CATEGORY_LABELS: Record<ComplianceCategory, string> = {
    [ComplianceCategory.PENAL]: 'Cumplimiento Penal',
    [ComplianceCategory.LABORAL]: 'Cumplimiento Laboral',
    [ComplianceCategory.SEGURIDAD]: 'Seguridad y Salud Ocupacional',
    [ComplianceCategory.MEDIOAMBIENTAL]: 'Cumplimiento Ambiental',
};

export const CATEGORY_COLORS: Record<ComplianceCategory, string> = {
    [ComplianceCategory.PENAL]: 'from-blue-600 to-blue-700',
    [ComplianceCategory.LABORAL]: 'from-red-600 to-red-700',
    [ComplianceCategory.SEGURIDAD]: 'from-orange-600 to-orange-700',
    [ComplianceCategory.MEDIOAMBIENTAL]: 'from-green-600 to-green-700',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
    [Priority.HIGH]: 'Alta',
    [Priority.MEDIUM]: 'Media',
    [Priority.LOW]: 'Baja',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
    [Priority.HIGH]: 'text-red-600 bg-red-100',
    [Priority.MEDIUM]: 'text-yellow-600 bg-yellow-100',
    [Priority.LOW]: 'text-blue-600 bg-blue-100',
};
