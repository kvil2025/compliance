// ═══════════════════════════════════════════════════════════════
// DEMO DATA SERVICE
// Datos centralizados para desarrollo. En producción, estos
// métodos consultarán Firestore directamente.
//
// USO:
//   import { DemoDataService } from '@/lib/demo-data';
//   const meetings = DemoDataService.getMeetings(tenantId);
//
// MIGRACIÓN A FIREBASE:
//   Reemplazar cada método por una query a Firestore.
//   La interfaz pública no cambia.
// ═══════════════════════════════════════════════════════════════

import {
    MeetingStatus,
    TaskStatus,
    Priority,
    ComplianceCategory,
} from '@/types';

// ─── Types for Demo Data ───────────────────────────────────────
export interface DemoMeeting {
    id: string;
    tenantId: string;
    title: string;
    date: Date;
    time: string;
    location: string;
    duration: number;
    attendeesCount: number;
    topicsCount: number;
    agreementsCount: number;
    status: MeetingStatus;
    hasAudio: boolean;
    hasTranscript: boolean;
}

export interface DemoTask {
    id: string;
    tenantId: string;
    meetingId: string;
    description: string;
    responsible: string;
    dueDate: Date;
    status: TaskStatus;
    priority: Priority;
    category: ComplianceCategory;
}

export interface DemoTraining {
    id: string;
    tenantId: string;
    title: string;
    category: ComplianceCategory;
    totalParticipants: number;
    completedParticipants: number;
    dueDate: Date;
    status: 'active' | 'completed' | 'scheduled';
}

export interface ComplianceMetric {
    month: string;
    penal: number;
    laboral: number;
    ambiental: number;
    seguridad: number;
    total: number;
}

export interface ActivityItem {
    id: string;
    tenantId: string;
    action: string;
    detail: string;
    timestamp: Date;
    type: 'meeting' | 'training' | 'task' | 'report' | 'alert';
    icon?: string;
}

export interface RiskItem {
    id: string;
    tenantId: string;
    area: string;
    description: string;
    level: 'critical' | 'high' | 'medium' | 'low';
    category: ComplianceCategory;
    daysOpen: number;
}

// ─── Raw Demo Data ─────────────────────────────────────────────

const DEMO_MEETINGS: DemoMeeting[] = [
    // Tenant 001 - Minera Los Andes
    { id: 'meet-001', tenantId: 'tenant-001', title: 'Reunión Quincenal Comité de Cumplimiento', date: new Date('2026-02-14'), time: '10:00', location: 'Sala de Directorio, Piso 5', duration: 75, attendeesCount: 8, topicsCount: 4, agreementsCount: 3, status: MeetingStatus.COMPLETED, hasAudio: true, hasTranscript: true },
    { id: 'meet-002', tenantId: 'tenant-001', title: 'Revisión Protocolos de Seguridad Mina', date: new Date('2026-02-07'), time: '09:00', location: 'Oficina Terreno - Faena Norte', duration: 90, attendeesCount: 12, topicsCount: 6, agreementsCount: 4, status: MeetingStatus.COMPLETED, hasAudio: true, hasTranscript: true },
    { id: 'meet-003', tenantId: 'tenant-001', title: 'Evaluación Impacto Ambiental Trimestral', date: new Date('2026-01-28'), time: '14:00', location: 'Sala Verde, Edificio Corporativo', duration: 60, attendeesCount: 5, topicsCount: 3, agreementsCount: 2, status: MeetingStatus.COMPLETED, hasAudio: false, hasTranscript: false },
    { id: 'meet-004', tenantId: 'tenant-001', title: 'Comité Paritario de Higiene y Seguridad', date: new Date('2026-02-27'), time: '11:00', location: 'Sala de Reuniones B', duration: 60, attendeesCount: 6, topicsCount: 0, agreementsCount: 0, status: MeetingStatus.SCHEDULED, hasAudio: false, hasTranscript: false },
    { id: 'meet-005', tenantId: 'tenant-001', title: 'Revisión Ley Karin - Capacitación Supervisores', date: new Date('2026-01-15'), time: '15:00', location: 'Auditorio Principal', duration: 120, attendeesCount: 25, topicsCount: 5, agreementsCount: 3, status: MeetingStatus.COMPLETED, hasAudio: false, hasTranscript: false },
    { id: 'meet-006', tenantId: 'tenant-001', title: 'Sesión Extraordinaria - Incidente Sector Norte', date: new Date('2026-02-03'), time: '08:30', location: 'Sala de Crisis', duration: 45, attendeesCount: 10, topicsCount: 2, agreementsCount: 5, status: MeetingStatus.COMPLETED, hasAudio: true, hasTranscript: false },

    // Tenant 002 - Constructora del Pacífico
    { id: 'meet-101', tenantId: 'tenant-002', title: 'Revisión Cumplimiento Laboral Mensual', date: new Date('2026-02-10'), time: '10:00', location: 'Oficina Central', duration: 60, attendeesCount: 4, topicsCount: 3, agreementsCount: 2, status: MeetingStatus.COMPLETED, hasAudio: false, hasTranscript: false },
    { id: 'meet-102', tenantId: 'tenant-002', title: 'Capacitación Prevención de Riesgos', date: new Date('2026-02-20'), time: '09:00', location: 'Sala Capacitaciones', duration: 90, attendeesCount: 15, topicsCount: 4, agreementsCount: 3, status: MeetingStatus.SCHEDULED, hasAudio: false, hasTranscript: false },
];

const DEMO_TASKS: DemoTask[] = [
    // Tenant 001
    { id: 'task-001', tenantId: 'tenant-001', meetingId: 'meet-001', description: 'Evaluar plataformas de canal de denuncias', responsible: 'Andrea Muñoz', dueDate: new Date('2026-02-28'), status: TaskStatus.IN_PROGRESS, priority: Priority.HIGH, category: ComplianceCategory.PENAL },
    { id: 'task-002', tenantId: 'tenant-001', meetingId: 'meet-001', description: 'Programar capacitación Ley Karin supervisores', responsible: 'Patricia Lagos', dueDate: new Date('2026-03-07'), status: TaskStatus.PENDING, priority: Priority.HIGH, category: ComplianceCategory.LABORAL },
    { id: 'task-003', tenantId: 'tenant-001', meetingId: 'meet-001', description: 'Elaborar informe incidente ambiental', responsible: 'Francisca Torres', dueDate: new Date('2026-02-21'), status: TaskStatus.OVERDUE, priority: Priority.HIGH, category: ComplianceCategory.MEDIOAMBIENTAL },
    { id: 'task-004', tenantId: 'tenant-001', meetingId: 'meet-001', description: 'Actualizar Manual de Prevención de Delitos', responsible: 'Romina Ulloa', dueDate: new Date('2026-03-15'), status: TaskStatus.PENDING, priority: Priority.MEDIUM, category: ComplianceCategory.PENAL },
    { id: 'task-005', tenantId: 'tenant-001', meetingId: 'meet-002', description: 'Realizar simulacro de emergencia sector norte', responsible: 'Roberto Silva', dueDate: new Date('2026-03-01'), status: TaskStatus.IN_PROGRESS, priority: Priority.HIGH, category: ComplianceCategory.SEGURIDAD },
    { id: 'task-006', tenantId: 'tenant-001', meetingId: 'meet-002', description: 'Renovar certificaciones ISO 45001', responsible: 'Diego Ramírez', dueDate: new Date('2026-04-01'), status: TaskStatus.PENDING, priority: Priority.MEDIUM, category: ComplianceCategory.SEGURIDAD },
    { id: 'task-007', tenantId: 'tenant-001', meetingId: 'meet-003', description: 'Enviar reporte ambiental Q1 a SERNAGEOMIN', responsible: 'Francisca Torres', dueDate: new Date('2026-03-31'), status: TaskStatus.PENDING, priority: Priority.HIGH, category: ComplianceCategory.MEDIOAMBIENTAL },
    { id: 'task-008', tenantId: 'tenant-001', meetingId: 'meet-005', description: 'Implementar protocolo de investigación denuncias', responsible: 'Andrea Muñoz', dueDate: new Date('2026-02-15'), status: TaskStatus.COMPLETED, priority: Priority.HIGH, category: ComplianceCategory.LABORAL },
    { id: 'task-009', tenantId: 'tenant-001', meetingId: 'meet-006', description: 'Completar análisis causa raíz incidente', responsible: 'Roberto Silva', dueDate: new Date('2026-02-10'), status: TaskStatus.COMPLETED, priority: Priority.HIGH, category: ComplianceCategory.SEGURIDAD },
    { id: 'task-010', tenantId: 'tenant-001', meetingId: 'meet-006', description: 'Remediación zona afectada sector norte', responsible: 'Diego Ramírez', dueDate: new Date('2026-03-20'), status: TaskStatus.IN_PROGRESS, priority: Priority.HIGH, category: ComplianceCategory.MEDIOAMBIENTAL },
];

const DEMO_TRAININGS: DemoTraining[] = [
    { id: 'train-001', tenantId: 'tenant-001', title: 'Prevención de Riesgos en Minería', category: ComplianceCategory.SEGURIDAD, totalParticipants: 45, completedParticipants: 38, dueDate: new Date('2026-03-15'), status: 'active' },
    { id: 'train-002', tenantId: 'tenant-001', title: 'Ley Karin - Acoso Laboral', category: ComplianceCategory.LABORAL, totalParticipants: 145, completedParticipants: 89, dueDate: new Date('2026-03-31'), status: 'active' },
    { id: 'train-003', tenantId: 'tenant-001', title: 'Modelo de Prevención de Delitos', category: ComplianceCategory.PENAL, totalParticipants: 30, completedParticipants: 30, dueDate: new Date('2026-01-31'), status: 'completed' },
    { id: 'train-004', tenantId: 'tenant-001', title: 'Gestión Ambiental ISO 14001', category: ComplianceCategory.MEDIOAMBIENTAL, totalParticipants: 20, completedParticipants: 12, dueDate: new Date('2026-04-15'), status: 'active' },
    { id: 'train-005', tenantId: 'tenant-001', title: 'Uso de EPP en Faena', category: ComplianceCategory.SEGURIDAD, totalParticipants: 80, completedParticipants: 80, dueDate: new Date('2026-01-15'), status: 'completed' },
    { id: 'train-006', tenantId: 'tenant-001', title: 'Canal de Denuncias y Whistleblowing', category: ComplianceCategory.PENAL, totalParticipants: 145, completedParticipants: 45, dueDate: new Date('2026-04-30'), status: 'active' },
    { id: 'train-007', tenantId: 'tenant-001', title: 'Protocolo de Emergencias Mineras', category: ComplianceCategory.SEGURIDAD, totalParticipants: 60, completedParticipants: 0, dueDate: new Date('2026-05-15'), status: 'scheduled' },
    { id: 'train-008', tenantId: 'tenant-001', title: 'Código de Ética y Conducta', category: ComplianceCategory.PENAL, totalParticipants: 145, completedParticipants: 120, dueDate: new Date('2026-02-28'), status: 'active' },
];

const DEMO_COMPLIANCE_HISTORY: ComplianceMetric[] = [
    { month: 'Sep', penal: 55, laboral: 60, ambiental: 45, seguridad: 50, total: 52 },
    { month: 'Oct', penal: 58, laboral: 62, ambiental: 50, seguridad: 55, total: 56 },
    { month: 'Nov', penal: 60, laboral: 65, ambiental: 52, seguridad: 60, total: 59 },
    { month: 'Dic', penal: 65, laboral: 68, ambiental: 58, seguridad: 65, total: 64 },
    { month: 'Ene', penal: 68, laboral: 70, ambiental: 60, seguridad: 68, total: 67 },
    { month: 'Feb', penal: 72, laboral: 75, ambiental: 65, seguridad: 72, total: 72 },
];

const DEMO_ACTIVITY: ActivityItem[] = [
    { id: 'act-001', tenantId: 'tenant-001', action: 'Reunión quincenal registrada', detail: 'Comité de Cumplimiento - 8 asistentes, 4 temas', timestamp: new Date('2026-02-14T10:00:00'), type: 'meeting' },
    { id: 'act-002', tenantId: 'tenant-001', action: 'Tarea completada', detail: 'Análisis causa raíz incidente - Roberto Silva', timestamp: new Date('2026-02-12T16:00:00'), type: 'task' },
    { id: 'act-003', tenantId: 'tenant-001', action: 'Capacitación completada', detail: '38/45 aprobaron "Prevención de Riesgos"', timestamp: new Date('2026-02-11T12:00:00'), type: 'training' },
    { id: 'act-004', tenantId: 'tenant-001', action: '⚠️ Tarea vencida', detail: 'Informe incidente ambiental - Francisca Torres', timestamp: new Date('2026-02-10T09:00:00'), type: 'alert' },
    { id: 'act-005', tenantId: 'tenant-001', action: 'Reporte mensual generado', detail: 'Informe Enero 2026 - disponible para descarga', timestamp: new Date('2026-02-05T14:00:00'), type: 'report' },
    { id: 'act-006', tenantId: 'tenant-001', action: 'Protocolo actualizado', detail: 'Protocolo de investigación de denuncias v2.0', timestamp: new Date('2026-02-03T11:00:00'), type: 'task' },
    { id: 'act-007', tenantId: 'tenant-001', action: 'Sesión extraordinaria', detail: 'Incidente Sector Norte - 10 asistentes', timestamp: new Date('2026-02-03T08:30:00'), type: 'meeting' },
    { id: 'act-008', tenantId: 'tenant-001', action: 'Capacitación completada', detail: '80/80 aprobaron "Uso de EPP en Faena"', timestamp: new Date('2026-01-30T15:00:00'), type: 'training' },
];

const DEMO_RISKS: RiskItem[] = [
    { id: 'risk-001', tenantId: 'tenant-001', area: 'Canal de Denuncias', description: 'No se ha implementado canal de denuncias anónimo digital', level: 'critical', category: ComplianceCategory.PENAL, daysOpen: 45 },
    { id: 'risk-002', tenantId: 'tenant-001', area: 'Incidente Ambiental', description: 'Informe de incidente sector norte pendiente de envío a autoridad', level: 'high', category: ComplianceCategory.MEDIOAMBIENTAL, daysOpen: 12 },
    { id: 'risk-003', tenantId: 'tenant-001', area: 'Capacitación Ley Karin', description: '56 empleados sin completar capacitación obligatoria', level: 'high', category: ComplianceCategory.LABORAL, daysOpen: 30 },
    { id: 'risk-004', tenantId: 'tenant-001', area: 'Certificación ISO 45001', description: 'Renovación vence en 6 semanas', level: 'medium', category: ComplianceCategory.SEGURIDAD, daysOpen: 10 },
    { id: 'risk-005', tenantId: 'tenant-001', area: 'Due Diligence Proveedores', description: '3 proveedores sin evaluación de riesgos actualizada', level: 'medium', category: ComplianceCategory.PENAL, daysOpen: 20 },
];

// ─── Public Service ────────────────────────────────────────────

export const DemoDataService = {
    // Meetings
    getMeetings: (tenantId: string) => DEMO_MEETINGS.filter(m => m.tenantId === tenantId),
    getMeeting: (meetingId: string) => DEMO_MEETINGS.find(m => m.id === meetingId),

    // Tasks
    getTasks: (tenantId: string) => DEMO_TASKS.filter(t => t.tenantId === tenantId),
    getTasksByStatus: (tenantId: string, status: TaskStatus) => DEMO_TASKS.filter(t => t.tenantId === tenantId && t.status === status),
    getOverdueTasks: (tenantId: string) => DEMO_TASKS.filter(t => t.tenantId === tenantId && t.status === TaskStatus.OVERDUE),

    // Trainings
    getTrainings: (tenantId: string) => DEMO_TRAININGS.filter(t => t.tenantId === tenantId),
    getActiveTrainings: (tenantId: string) => DEMO_TRAININGS.filter(t => t.tenantId === tenantId && t.status === 'active'),

    // Compliance
    getComplianceHistory: (tenantId: string) => {
        // Only return demo history for tenant-001. New companies have no history.
        if (tenantId === 'tenant-001') return DEMO_COMPLIANCE_HISTORY;
        return [];
    },
    getComplianceByCategory: (tenantId: string) => {
        const history = tenantId === 'tenant-001' ? DEMO_COMPLIANCE_HISTORY : [];
        if (history.length === 0) {
            return [
                { category: 'Penal', score: 0, color: '#ef4444', icon: '⚖️' },
                { category: 'Laboral', score: 0, color: '#3b82f6', icon: '👷' },
                { category: 'Ambiental', score: 0, color: '#22c55e', icon: '🌿' },
                { category: 'Seguridad', score: 0, color: '#f97316', icon: '🛡️' },
            ];
        }
        const latest = history[history.length - 1];
        return [
            { category: 'Penal', score: latest.penal, color: '#ef4444', icon: '⚖️' },
            { category: 'Laboral', score: latest.laboral, color: '#3b82f6', icon: '👷' },
            { category: 'Ambiental', score: latest.ambiental, color: '#22c55e', icon: '🌿' },
            { category: 'Seguridad', score: latest.seguridad, color: '#f97316', icon: '🛡️' },
        ];
    },

    // Activity
    getRecentActivity: (tenantId: string, limit = 8) =>
        DEMO_ACTIVITY.filter(a => a.tenantId === tenantId).slice(0, limit),

    // Risks
    getRisks: (tenantId: string) => DEMO_RISKS.filter(r => r.tenantId === tenantId),
    getCriticalRisks: (tenantId: string) => DEMO_RISKS.filter(r => r.tenantId === tenantId && (r.level === 'critical' || r.level === 'high')),

    // Dashboard Stats
    getDashboardStats: (tenantId: string) => {
        const meetings = DEMO_MEETINGS.filter(m => m.tenantId === tenantId);
        const tasks = DEMO_TASKS.filter(t => t.tenantId === tenantId);
        const trainings = DEMO_TRAININGS.filter(t => t.tenantId === tenantId);
        const risks = DEMO_RISKS.filter(r => r.tenantId === tenantId);

        return {
            totalMeetings: meetings.length,
            completedMeetings: meetings.filter(m => m.status === MeetingStatus.COMPLETED).length,
            scheduledMeetings: meetings.filter(m => m.status === MeetingStatus.SCHEDULED).length,
            totalTasks: tasks.length,
            pendingTasks: tasks.filter(t => t.status === TaskStatus.PENDING).length,
            inProgressTasks: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
            overdueTasks: tasks.filter(t => t.status === TaskStatus.OVERDUE).length,
            completedTasks: tasks.filter(t => t.status === TaskStatus.COMPLETED).length,
            activeTrainings: trainings.filter(t => t.status === 'active').length,
            completedTrainings: trainings.filter(t => t.status === 'completed').length,
            criticalRisks: risks.filter(r => r.level === 'critical').length,
            highRisks: risks.filter(r => r.level === 'high').length,
            nextMeeting: meetings.find(m => m.status === MeetingStatus.SCHEDULED),
        };
    },

    // Task distribution by category
    getTaskDistribution: (tenantId: string) => {
        const tasks = DEMO_TASKS.filter(t => t.tenantId === tenantId);
        return [
            { name: 'Penal', value: tasks.filter(t => t.category === ComplianceCategory.PENAL).length, color: '#ef4444' },
            { name: 'Laboral', value: tasks.filter(t => t.category === ComplianceCategory.LABORAL).length, color: '#3b82f6' },
            { name: 'Ambiental', value: tasks.filter(t => t.category === ComplianceCategory.MEDIOAMBIENTAL).length, color: '#22c55e' },
            { name: 'Seguridad', value: tasks.filter(t => t.category === ComplianceCategory.SEGURIDAD).length, color: '#f97316' },
        ];
    },
};
