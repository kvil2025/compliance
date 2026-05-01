import { ComplianceCategory } from '@/types';
import type { Course as CoreCourse, CourseModule } from '@/types';

// ═══════════════════════════════════════════════════════
// Re-export core types for backward compatibility
// ═══════════════════════════════════════════════════════

export type { CourseModule } from '@/types';

// Extended Course with inline modules for demo/legacy data
// In production, modules live in subcollection courses/{id}/modules
export interface DemoModule {
    id: string;
    title: string;
    description: string;
    duration: number;
    youtubeId: string;
    completed: boolean;
    order?: number;
}

export interface Course extends CoreCourse {
    modules: DemoModule[];
    totalDuration: number;
    totalParticipants: number;
    completedParticipants: number;
}

// ═══════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════

export const CATEGORY_LABELS: Record<string, string> = {
    [ComplianceCategory.PENAL]: 'Cumplimiento Penal',
    [ComplianceCategory.LABORAL]: 'Cumplimiento Laboral',
    [ComplianceCategory.MEDIOAMBIENTAL]: 'Cumplimiento Ambiental',
    [ComplianceCategory.SEGURIDAD]: 'Seguridad y Salud Ocupacional',
};

export const CATEGORY_COLORS: Record<string, { bg: string; badge: string; border: string }> = {
    [ComplianceCategory.PENAL]: { bg: 'bg-red-50', badge: 'bg-red-100 text-red-700', border: 'border-red-200' },
    [ComplianceCategory.LABORAL]: { bg: 'bg-blue-50', badge: 'bg-blue-100 text-blue-700', border: 'border-blue-200' },
    [ComplianceCategory.MEDIOAMBIENTAL]: { bg: 'bg-emerald-50', badge: 'bg-emerald-100 text-emerald-700', border: 'border-emerald-200' },
    [ComplianceCategory.SEGURIDAD]: { bg: 'bg-orange-50', badge: 'bg-orange-100 text-orange-700', border: 'border-orange-200' },
};

export const THUMBNAIL_OPTIONS = ['🏛️', '⚖️', '🦺', '🌿', '🎯', '📚', '🔒', '💼', '🛡️', '📋', '🏗️', '⚡'];

/**
 * Extract YouTube video ID from various URL formats or return the raw ID.
 */
export function extractYouTubeId(input: string): string {
    if (!input) return '';
    // Already an ID (no slashes or dots)
    if (/^[a-zA-Z0-9_-]{11}$/.test(input.trim())) return input.trim();

    try {
        const url = new URL(input);
        // youtu.be/ID
        if (url.hostname === 'youtu.be') return url.pathname.slice(1).split('/')[0];
        // youtube.com/watch?v=ID
        if (url.searchParams.has('v')) return url.searchParams.get('v') || '';
        // youtube.com/embed/ID
        const embedMatch = url.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
        if (embedMatch) return embedMatch[1];
    } catch {
        // Not a valid URL, return trimmed input
    }

    return input.trim();
}

/**
 * Generate a unique ID for new entities.
 */
export function generateId(prefix: string = 'id'): string {
    // 🔒 ME-06: crypto.randomUUID() instead of predictable Date.now()
    return `${prefix}-${crypto.randomUUID().split('-').slice(0, 2).join('')}`;
}

// ═══════════════════════════════════════════════════════
// DEMO COURSES
// ═══════════════════════════════════════════════════════

// Helper to add 3NF required fields to demo data
function demoCourse(data: Omit<Course, 'tenantId' | 'createdAt' | 'updatedAt'>): Course {
    return {
        ...data,
        tenantId: 'demo-tenant',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2026-01-01'),
    };
}

export const DEFAULT_COURSES: Course[] = [
    demoCourse({
        id: 'course-001',
        title: 'Ley Karin — Acoso Laboral y Violencia en el Trabajo',
        description: 'Capacitación obligatoria sobre la Ley 21.643 que modifica el Código del Trabajo en materia de prevención, investigación y sanción del acoso laboral, sexual y violencia en el trabajo.',
        category: ComplianceCategory.LABORAL,
        thumbnail: '🏛️',
        instructor: 'Dra. María Fernanda Torres',
        instructorOrg: 'Ávila Elgueta Consultores',
        totalDuration: 90,
        totalParticipants: 145,
        completedParticipants: 89,
        rating: 4.8,
        mandatory: true,
        status: 'active',
        tags: ['Ley Karin', 'Obligatorio', 'Laboral'],
        startDate: new Date('2026-01-10'),
        dueDate: new Date('2026-03-15'),
        objectives: [
            'Comprender el alcance y objetivos de la Ley 21.643',
            'Identificar las conductas de acoso laboral, sexual y violencia',
            'Conocer el protocolo de prevención y denuncia',
            'Aplicar las obligaciones del empleador en la práctica',
        ],
        modules: [
            { id: 'mod-001', title: '¿Qué es la Ley Karin?', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Introducción a la Ley 21.643 y sus principales cambios al Código del Trabajo.' },
            { id: 'mod-002', title: 'Tipos de Acoso y Violencia', duration: 30, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Identificación de conductas de acoso laboral, sexual y violencia en el trabajo.' },
            { id: 'mod-003', title: 'Protocolo de Denuncia', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Procedimiento paso a paso para realizar una denuncia de acoso o violencia.' },
            { id: 'mod-004', title: 'Rol del Empleador', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Obligaciones y responsabilidades del empleador ante situaciones de acoso.' },
        ],
    }),
    demoCourse({
        id: 'course-002',
        title: 'Modelo de Prevención de Delitos — Ley 20.393',
        description: 'Capacitación sobre responsabilidad penal de las personas jurídicas y el modelo de prevención de delitos. Incluye análisis de casos y mejores prácticas.',
        category: ComplianceCategory.PENAL,
        thumbnail: '⚖️',
        instructor: 'Carlos Ávila Elgueta',
        instructorOrg: 'Ávila Elgueta Consultores',
        totalDuration: 120,
        totalParticipants: 145,
        completedParticipants: 52,
        rating: 4.9,
        mandatory: true,
        status: 'active',
        tags: ['MPD', 'Ley 20.393', 'Obligatorio'],
        startDate: new Date('2026-01-15'),
        dueDate: new Date('2026-04-30'),
        objectives: [
            'Entender la responsabilidad penal de las personas jurídicas',
            'Conocer los delitos base de la Ley 20.393',
            'Implementar un canal de denuncias efectivo',
            'Realizar due diligence a terceros y proveedores',
        ],
        modules: [
            { id: 'mod-005', title: 'Introducción al MPD', duration: 30, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Fundamentos de la responsabilidad penal de las personas jurídicas en Chile.' },
            { id: 'mod-006', title: 'Delitos Base', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Catálogo de delitos cubiertos por la Ley 20.393 y sus implicaciones.' },
            { id: 'mod-007', title: 'Canal de Denuncias', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Implementación y gestión del canal de denuncias anónimo.' },
            { id: 'mod-008', title: 'Due Diligence', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Procesos de debida diligencia para terceros y proveedores.' },
            { id: 'mod-009', title: 'Caso Práctico', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Análisis de casos reales de responsabilidad penal empresarial.' },
        ],
    }),
    demoCourse({
        id: 'course-003',
        title: 'Prevención de Riesgos en Faena',
        description: 'Capacitación sobre prevención de riesgos laborales en operaciones mineras. Incluye uso de EPP, protocolos de emergencia y seguridad en espacios confinados.',
        category: ComplianceCategory.SEGURIDAD,
        thumbnail: '🦺',
        instructor: 'Roberto Silva Muñoz',
        instructorOrg: 'Mutualseg',
        totalDuration: 60,
        totalParticipants: 78,
        completedParticipants: 65,
        rating: 4.6,
        mandatory: true,
        status: 'active',
        tags: ['EPP', 'Seguridad', 'Minería'],
        startDate: new Date('2025-12-01'),
        dueDate: new Date('2026-02-28'),
        objectives: [
            'Usar correctamente el EPP',
            'Conocer protocolos de emergencia',
            'Trabajar de forma segura en espacios confinados',
        ],
        modules: [
            { id: 'mod-010', title: 'EPP Nivel Básico', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Uso correcto del equipo de protección personal en faena.' },
            { id: 'mod-011', title: 'Protocolo de Emergencias', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Planes de evacuación y respuesta ante emergencias.' },
            { id: 'mod-012', title: 'Espacios Confinados', duration: 20, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Seguridad en trabajos dentro de espacios confinados.' },
        ],
    }),
    demoCourse({
        id: 'course-004',
        title: 'Gestión Ambiental — ISO 14001',
        description: 'Introducción a los sistemas de gestión ambiental bajo la norma ISO 14001.',
        category: ComplianceCategory.MEDIOAMBIENTAL,
        thumbnail: '🌿',
        instructor: 'Francisca Torres',
        instructorOrg: 'EcoConsult',
        totalDuration: 75,
        totalParticipants: 40,
        completedParticipants: 12,
        rating: 4.5,
        mandatory: false,
        status: 'upcoming',
        tags: ['ISO 14001', 'Ambiental', 'Opcional'],
        startDate: new Date('2026-03-01'),
        dueDate: new Date('2026-05-31'),
        objectives: [
            'Entender la estructura de ISO 14001',
            'Identificar aspectos ambientales significativos',
            'Elaborar reportes ambientales',
        ],
        modules: [
            { id: 'mod-013', title: 'Fundamentos ISO 14001', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Estructura y principios de la norma ISO 14001.' },
            { id: 'mod-014', title: 'Aspectos Ambientales', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Identificación y evaluación de aspectos ambientales significativos.' },
            { id: 'mod-015', title: 'Reportes Ambientales', duration: 25, youtubeId: 'dQw4w9WgXcQ', completed: false, description: 'Elaboración de informes ambientales según normativa.' },
        ],
    }),
    demoCourse({
        id: 'course-005',
        title: 'Ética Empresarial y Compliance',
        description: 'Curso avanzado sobre ética empresarial, gobierno corporativo y mejores prácticas de compliance para directivos y gerentes.',
        category: ComplianceCategory.PENAL,
        thumbnail: '🎯',
        instructor: 'Dr. Carlos Ávila',
        instructorOrg: 'Ávila Elgueta Consultores',
        totalDuration: 45,
        totalParticipants: 30,
        completedParticipants: 30,
        rating: 5.0,
        mandatory: false,
        status: 'completed',
        tags: ['Ética', 'Gobierno Corporativo', 'Directivos'],
        startDate: new Date('2025-09-01'),
        dueDate: new Date('2025-11-30'),
        objectives: [
            'Comprender la ética empresarial',
            'Conocer el gobierno corporativo',
            'Analizar casos emblemáticos',
        ],
        modules: [
            { id: 'mod-016', title: 'Ética y Compliance', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Relación entre ética empresarial y programas de compliance.' },
            { id: 'mod-017', title: 'Gobierno Corporativo', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Estructura de gobierno corporativo y su rol en compliance.' },
            { id: 'mod-018', title: 'Casos de Estudio', duration: 15, youtubeId: 'dQw4w9WgXcQ', completed: true, description: 'Análisis de casos emblemáticos de compliance corporativo.' },
        ],
    }),
];
