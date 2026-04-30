// ═══════════════════════════════════════════════════════════════
// COMPLIANCE PRO — NORMALIZED TYPE SYSTEM (3NF)
//
// Source of truth for all data contracts.
// Every interface here maps 1:1 to a Firestore collection or subcollection.
//
// Conventions:
//   - All top-level docs have: id, tenantId, createdAt, updatedAt
//   - Timestamps use Date in TS, Timestamp in Firestore
//   - Denormalized counters REMOVED — use queries or compliance_snapshots
//   - Arrays of primitives (string[]) OK for NoSQL
//   - Arrays of objects → subcollection
// ═══════════════════════════════════════════════════════════════

// ─── ENUMS ─────────────────────────────────────────────────────

export enum UserRole {
    SUPER_ADMIN = 'super_admin', // Socios
    ADMIN_CLIENT = 'admin_client', // Ej: Romina Ulloa
    USER = 'user', // Trabajadores
}

export enum TenantStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
    SUSPENDED = 'suspended',
}

export enum SubscriptionPlan {
    BASIC = 'basic',
    PROFESSIONAL = 'professional',
    ENTERPRISE = 'enterprise',
}

export enum ComplianceCategory {
    PENAL = 'penal',
    LABORAL = 'laboral',
    MEDIOAMBIENTAL = 'medioambiental',
    SEGURIDAD = 'seguridad',
}

export enum MeetingStatus {
    SCHEDULED = 'scheduled',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

export enum TaskStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    OVERDUE = 'overdue',
}

export enum Priority {
    HIGH = 'high',
    MEDIUM = 'medium',
    LOW = 'low',
}

export enum ChecklistStatus {
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    ARCHIVED = 'archived',
}

export enum ItemStatus {
    COMPLIANT = 'compliant',
    NON_COMPLIANT = 'non_compliant',
    PARTIAL = 'partial',
    PENDING = 'pending',
}

export enum TrainingType {
    INDUCTION = 'induction',
    REFRESHER = 'refresher',
    SPECIALIZED = 'specialized',
    CERTIFICATION = 'certification',
    WORKSHOP = 'workshop',
}

export enum TrainingModality {
    IN_PERSON = 'in_person',
    VIRTUAL = 'virtual',
    HYBRID = 'hybrid',
}

export enum TrainingStatus {
    SCHEDULED = 'scheduled',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

export enum MaterialType {
    PDF = 'pdf',
    VIDEO = 'video',
    PRESENTATION = 'presentation',
    DOCUMENT = 'document',
    LINK = 'link',
}

export enum AttachmentType {
    PDF = 'pdf',
    IMAGE = 'image',
    DOCUMENT = 'document',
    OTHER = 'other',
}

export enum EvidenceType {
    DOCUMENT = 'document',
    IMAGE = 'image',
    VIDEO = 'video',
    AUDIO = 'audio',
    OTHER = 'other',
}

export enum ReportType {
    MONTHLY = 'monthly',
    QUARTERLY = 'quarterly',
    ANNUAL = 'annual',
    CUSTOM = 'custom',
}

export enum NotificationType {
    MEETING_REMINDER = 'meeting_reminder',
    REPORT_READY = 'report_ready',
    CERTIFICATE_ISSUED = 'certificate_issued',
    TASK_OVERDUE = 'task_overdue',
}

export enum RiskLevel {
    CRITICAL = 'critical',
    HIGH = 'high',
    MEDIUM = 'medium',
    LOW = 'low',
}

// ─── 1. USERS (Collection: users) ──────────────────────────────

export interface User {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    role: UserRole;
    tenantId: string;
    createdAt: Date;
    lastLogin: Date;
}

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    role: UserRole | string;
    tenantId: string;
    createdAt: Date;
    updatedAt: Date;
}

// ─── 2. TENANTS (Collection: tenants) ──────────────────────────
// ✅ 3NF: Removed denormalized counters (complianceScore, totalEmployees,
//         activeTrainings, meetingsCount) — now derived from queries

export interface Tenant {
    id: string;
    name: string;
    rut: string;                    // 🔐 PII — encrypt at rest
    industry: string;
    address: string;
    city: string;
    region: string;

    // Contact
    contactPerson: string;
    contactEmail: string;           // 🔐 PII
    contactPhone: string;           // 🔐 PII

    // Legal representative
    legalRepName: string;
    legalRepRut: string;            // 🔐 PII

    // State
    status: TenantStatus;
    subscription: SubscriptionPlan;

    // Integrations
    driveRootFolderId?: string;
    logoUrl?: string;

    // Metadata
    createdAt: Date;
    createdBy: string;
    updatedAt: Date;
}

export type TenantFormData = Omit<Tenant,
    'id' | 'createdAt' | 'updatedAt' | 'createdBy'
>;

// ─── 3. MEETINGS (Collection: meetings) ────────────────────────
// ✅ 3NF: Extracted attendees[], topics[], agreements[], nextSteps[]
//         as separate types; kept inline for now (NoSQL pragmatic)

export interface Meeting {
    id: string;
    tenantId: string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;

    title: string;
    date: Date;
    time: string;
    location: string;
    duration: number;

    // Inline arrays (acceptable for NoSQL — short lists per meeting)
    attendees: Attendee[];
    topics: Topic[];
    agreements: Agreement[];
    nextSteps: NextStep[];
    attachments?: Attachment[];

    status: MeetingStatus;
}

export interface Attendee {
    id: string;
    name: string;
    email: string;
    role: string;
    attended: boolean;
}

export interface Topic {
    id: string;
    title: string;
    description: string;
    category?: ComplianceCategory;
}

export interface Agreement {
    id: string;
    description: string;
    relatedTopic?: string;
    priority: Priority;
}

export interface NextStep {
    id: string;
    description: string;
    responsible: string;
    responsibleEmail?: string;
    dueDate: Date;
    status: TaskStatus;
    relatedAgreement?: string;
}

export interface Attachment {
    id: string;
    name: string;
    type: AttachmentType;
    url: string;
    size: number;
    uploadedBy: string;
    uploadedAt: Date;
}

// ─── 4. TASKS (Collection: tasks) — NEW ────────────────────────
// ✅ 3NF: Standalone entity, replaces NextStep + DemoTask

export interface Task {
    id: string;
    tenantId: string;
    meetingId?: string;             // FK → meetings (nullable)
    description: string;
    responsible: string;
    responsibleEmail?: string;
    dueDate: Date;
    status: TaskStatus;
    priority: Priority;
    category: ComplianceCategory;
    createdAt: Date;
    updatedAt: Date;
}

// ─── 5. TRAININGS (Collection: trainings) ──────────────────────
// ✅ 3NF: Removed participants[] — now subcollection

export interface Training {
    id: string;
    tenantId: string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;

    title: string;
    description: string;
    category: ComplianceCategory;
    type: TrainingType;
    modality: TrainingModality;

    startDate: Date;
    endDate?: Date;
    duration: number;
    location?: string;
    virtualLink?: string;

    // Instructor (kept inline — not worth a separate collection)
    instructor: string;
    instructorEmail?: string;
    instructorOrganization?: string;

    // Simple arrays OK
    targetAudience: string[];
    maxParticipants?: number;
    objectives: string[];
    topics: string[];
    materials?: TrainingMaterial[];

    status: TrainingStatus;
    completionRate?: number;
    certificateTemplate?: string;
    certificateIssued: boolean;
}

// ─── 5a. TRAINING PARTICIPANTS (Subcollection: trainings/{id}/participants)
// ✅ 3NF: Extracted from Training.participants[]

export interface TrainingParticipant {
    id: string;
    name: string;
    email: string;
    position?: string;
    department?: string;
    attended: boolean;
    attendanceDate?: Date;
    score?: number;
    passed?: boolean;
    certificateIssued: boolean;
    certificateId?: string;
    certificateIssuedAt?: Date;
    notes?: string;
}

export interface TrainingMaterial {
    id: string;
    name: string;
    type: MaterialType;
    url: string;
    uploadedAt: Date;
    uploadedBy: string;
}

// ─── 6. COURSES (Collection: courses) ──────────────────────────
// ✅ 3NF: UNIFIED type (was duplicated in types/ and academia-data)
//         Removed: modules[] (→ subcollection), totalDuration (→ derived),
//         totalParticipants/completedParticipants (→ derived from enrollments)

export interface Course {
    id: string;
    tenantId: string;               // ✅ NEW — multi-tenant isolation
    title: string;
    description: string;
    category: ComplianceCategory;
    thumbnail: string;              // Emoji or URL
    instructor: string;
    instructorOrg: string;
    mandatory: boolean;
    status: 'active' | 'upcoming' | 'completed';
    tags: string[];
    startDate: Date;
    dueDate: Date;
    objectives: string[];
    rating: number;
    createdAt: Date;
    updatedAt: Date;
}

// ─── 6a. COURSE MODULES (Subcollection: courses/{id}/modules)
// ✅ 3NF: Extracted from Course.modules[]

export interface CourseModule {
    id: string;
    title: string;
    description: string;
    duration: number;
    youtubeId: string;
    order: number;                  // ✅ NEW — explicit ordering
}

// ─── 6b. ENROLLMENTS (Collection: enrollments)
// ✅ 3NF: Replaces LessonProgress[] + completedParticipants counter

export interface CourseEnrollment {
    id: string;
    userId: string;
    courseId: string;
    tenantId: string;
    moduleProgress: {
        [moduleId: string]: {
            completed: boolean;
            completedAt?: Date;
        };
    };
    enrolledAt: Date;
    completedAt?: Date;
}

// ─── 7. COMPLIANCE SNAPSHOTS (Collection: compliance_snapshots) — NEW
// ✅ 3NF: Replaces Tenant.complianceScore (static) + DemoDataService.getComplianceHistory()

export interface ComplianceSnapshot {
    id: string;
    tenantId: string;
    period: string;                 // "2026-02" (YYYY-MM)
    scores: {
        penal: number;
        laboral: number;
        ambiental: number;
        seguridad: number;
        total: number;
    };
    tasksCompleted: number;
    tasksTotal: number;
    trainingsCompleted: number;
    trainingsTotal: number;
    meetingsHeld: number;
    openRisks: number;
    calculatedAt: Date;
    calculatedBy: 'system' | string;
}

// ─── 8. RISKS (Collection: risks) — NEW
// ✅ 3NF: Replaces DemoDataService.getRisks() hardcoded array

export interface Risk {
    id: string;
    tenantId: string;
    area: string;
    description: string;
    level: RiskLevel;
    category: ComplianceCategory;
    daysOpen: number;
    status: 'open' | 'mitigated' | 'closed';
    createdAt: Date;
    updatedAt: Date;
}

// ─── 9. CERTIFICATES (Collection: certificates) ────────────────
// ✅ 3NF: Kept denormalized participant/training names for PDF generation
//         (justified: certs are snapshots, referenced data may change)

export interface Certificate {
    id: string;
    trainingId: string;
    participantId: string;
    tenantId: string;
    participantName: string;
    participantEmail: string;
    trainingTitle: string;
    trainingCategory: ComplianceCategory;
    trainingDuration: number;
    issueDate: Date;
    expiryDate?: Date;
    certificateNumber: string;
    score?: number;
    verificationCode: string;
    isValid: boolean;
}

// ─── 10. REPORTS (Collection: reports) ──────────────────────────

export interface Report {
    id: string;
    tenantId: string;
    type: ReportType;
    period: ReportPeriod;
    generatedAt: Date;
    generatedBy: string;
    pdfUrl: string;
    driveFileId?: string;
    data: ReportData;
}

export interface ReportPeriod {
    startDate: Date;
    endDate: Date;
}

export interface ReportData {
    complianceMetrics: ComplianceMetrics;
    recommendations: string[];
}

export interface ComplianceMetrics {
    overallScore: number;
    categoryScores: {
        [key in ComplianceCategory]: number;
    };
    trendsData: TrendDataPoint[];
}

export interface TrendDataPoint {
    date: Date;
    score: number;
}

// ─── 11. ONBOARDING (Collection: onboarding_checklists) ────────

export interface OnboardingChecklist {
    id: string;
    tenantId: string;
    createdAt: Date;
    updatedAt: Date;
    status: ChecklistStatus;
    items: ChecklistItem[];
    completionPercentage: number;
}

export interface ChecklistItem {
    id: string;
    category: ComplianceCategory;
    question: string;
    status: ItemStatus;
    evidence?: Evidence[];
    notes?: string;
    priority: Priority;
}

export interface Evidence {
    id: string;
    name: string;
    type: EvidenceType;
    url: string;
    driveFileId?: string;
    uploadedBy: string;
    uploadedAt: Date;
    size: number;
}

// ─── 12. NOTIFICATIONS (Collection: notifications) ─────────────

export interface Notification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    read: boolean;
    createdAt: Date;
    actionUrl?: string;
}

// ─── 13. AUDIT LOGS (Collection: audit_logs) ────────────────────
// Immutable — no update/delete allowed

export interface AuditLog {
    id: string;
    userId: string;
    userEmail: string;
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'READ' | 'LOGIN' | 'LOGOUT' | 'EXPORT' | 'UPLOAD';
    collectionName: string;
    documentId: string;
    tenantId: string;
    description?: string;
    changes?: Record<string, { before: unknown; after: unknown }>;
    metadata?: Record<string, unknown>;
    timestamp: Date;
}

// ─── 14. DEMO REQUESTS (Collection: demo_requests) ─────────────

export interface DemoRequest {
    id: string;
    name: string;
    email: string;
    company: string;
    phone?: string;
    message?: string;
    createdAt: Date;
    status: 'pending' | 'contacted' | 'converted' | 'dismissed';
}
