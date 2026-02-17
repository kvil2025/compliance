// User & Authentication Types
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

export enum UserRole {
    SUPER_ADMIN = 'super_admin', // Socios
    ADMIN_CLIENT = 'admin_client', // Ej: Romina Ulloa
    USER = 'user', // Trabajadores
}

// Tenant (Cliente) Types
export interface Tenant {
    id: string;
    name: string;
    rut: string;
    industry: string;
    contactPerson: string;
    contactEmail: string;
    contactPhone: string;
    driveRootFolderId?: string;
    createdAt: Date;
    status: TenantStatus;
    subscription: SubscriptionPlan;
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

// Onboarding Types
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

export enum ComplianceCategory {
    PENAL = 'penal',
    LABORAL = 'laboral',
    MEDIOAMBIENTAL = 'medioambiental',
    SEGURIDAD = 'seguridad',
}

export enum ItemStatus {
    COMPLIANT = 'compliant',
    NON_COMPLIANT = 'non_compliant',
    PARTIAL = 'partial',
    PENDING = 'pending',
}

export enum ChecklistStatus {
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    ARCHIVED = 'archived',
}

export enum Priority {
    HIGH = 'high',
    MEDIUM = 'medium',
    LOW = 'low',
}

// Bitácora Types
export interface Meeting {
    id: string;
    tenantId: string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;

    // Datos básicos
    title: string;
    date: Date;
    time: string; // HH:MM format
    location: string;
    duration: number; // minutes

    // Participantes
    attendees: Attendee[];

    // Contenido
    topics: Topic[];
    agreements: Agreement[];
    nextSteps: NextStep[];

    // Evidencias (opcional)
    attachments?: Attachment[];

    // Estado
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

export enum MeetingStatus {
    SCHEDULED = 'scheduled',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

export enum AttachmentType {
    PDF = 'pdf',
    IMAGE = 'image',
    DOCUMENT = 'document',
    OTHER = 'other',
}

export enum TaskStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    OVERDUE = 'overdue',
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

export enum EvidenceType {
    DOCUMENT = 'document',
    IMAGE = 'image',
    VIDEO = 'video',
    AUDIO = 'audio',
    OTHER = 'other',
}

// Academia (E-learning) Types
export interface Course {
    id: string;
    title: string;
    description: string;
    category: ComplianceCategory;
    thumbnailUrl: string;
    lessons: Lesson[];
    duration: number; // minutes
    createdAt: Date;
    updatedAt: Date;
    isActive: boolean;
}

export interface Lesson {
    id: string;
    courseId: string;
    title: string;
    description: string;
    videoUrl: string; // Vimeo URL
    duration: number; // minutes
    order: number;
    quiz?: Quiz;
}

export interface Quiz {
    id: string;
    lessonId: string;
    questions: QuizQuestion[];
    passingScore: number; // percentage
}

export interface QuizQuestion {
    id: string;
    question: string;
    options: string[];
    correctAnswer: number; // index
    explanation?: string;
}

export interface CourseEnrollment {
    id: string;
    userId: string;
    courseId: string;
    enrolledAt: Date;
    progress: LessonProgress[];
    completedAt?: Date;
    certificateUrl?: string;
}

export interface LessonProgress {
    lessonId: string;
    completed: boolean;
    completedAt?: Date;
    quizScore?: number;
    quizAttempts: number;
}

// Reporting Types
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

export enum ReportType {
    MONTHLY = 'monthly',
    QUARTERLY = 'quarterly',
    ANNUAL = 'annual',
    CUSTOM = 'custom',
}

export interface ReportPeriod {
    startDate: Date;
    endDate: Date;
}

export interface ReportData {
    meetings: Meeting[];
    completedTrainings: CourseEnrollment[];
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

// Notification Types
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

export enum NotificationType {
    MEETING_REMINDER = 'meeting_reminder',
    REPORT_READY = 'report_ready',
    CERTIFICATE_ISSUED = 'certificate_issued',
    TASK_OVERDUE = 'task_overdue',
}

// Academia (Training) Types
export interface Training {
    id: string;
    tenantId: string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;

    // Basic info
    title: string;
    description: string;
    category: ComplianceCategory;
    type: TrainingType;
    modality: TrainingModality;

    // Schedule
    startDate: Date;
    endDate?: Date;
    duration: number; // minutes
    location?: string;
    virtualLink?: string;

    // Instructor
    instructor: string;
    instructorEmail?: string;
    instructorOrganization?: string;

    // Participants
    targetAudience: string[];
    maxParticipants?: number;
    participants: TrainingParticipant[];

    // Content
    objectives: string[];
    topics: string[];
    materials?: TrainingMaterial[];

    // Status
    status: TrainingStatus;
    completionRate?: number;

    // Certification
    certificateTemplate?: string;
    certificateIssued: boolean;
}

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

export interface Certificate {
    id: string;
    trainingId: string;
    participantId: string;
    tenantId: string;

    // Participant info
    participantName: string;
    participantEmail: string;

    // Training info
    trainingTitle: string;
    trainingCategory: ComplianceCategory;
    trainingDuration: number;

    // Certificate details
    issueDate: Date;
    expiryDate?: Date;
    certificateNumber: string;
    score?: number;

    // Verification
    verificationCode: string;
    isValid: boolean;
}

