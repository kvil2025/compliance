/**
 * ═══════════════════════════════════════════════════════════════
 * FIRESTORE SERVICES — Normalized 3NF Data Access Layer
 *
 * Single source of truth for all Firestore queries.
 * Each service maps 1:1 to a Firestore collection.
 *
 * Usage:
 *   import { MeetingService, TaskService } from '@/lib/firestore-services';
 *   const meetings = await MeetingService.list(tenantId);
 * ═══════════════════════════════════════════════════════════════
 */

import {
    collection, query, where, orderBy, getDocs, getDoc,
    doc, addDoc, updateDoc, deleteDoc, serverTimestamp,
    Timestamp, limit as firestoreLimit, startAfter,
    QueryConstraint, QueryDocumentSnapshot, DocumentData,
    getCountFromServer,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type {
    Meeting, Task, Training, Risk, ComplianceSnapshot,
    Course, CourseModule, CourseEnrollment,
    TaskStatus, ComplianceCategory, MeetingStatus,
} from '@/types';

// ─── Helpers ───────────────────────────────────────────────────

function toDate(val: any): Date {
    if (val?.toDate) return val.toDate();
    if (val instanceof Date) return val;
    return new Date(val);
}

function tenantQuery(collectionName: string, tenantId: string, ...constraints: QueryConstraint[]) {
    return query(
        collection(db, collectionName),
        where('tenantId', '==', tenantId),
        ...constraints,
    );
}

// ─── Meeting Service ───────────────────────────────────────────

export const MeetingService = {
    async list(tenantId: string): Promise<Meeting[]> {
        const q = tenantQuery('meetings', tenantId, orderBy('date', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            date: toDate(d.data().date),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Meeting));
    },

    /**
     * ME-07: Paginated list using startAfter cursor.
     * @param tenantId  Tenant ID for isolation
     * @param pageSize  Docs per page (default 10)
     * @param cursor    Last document from previous page (null for first page)
     * @param status    Optional status filter
     * @returns { items, nextCursor, hasMore }
     */
    async listPaginated(
        tenantId: string,
        pageSize = 10,
        cursor: QueryDocumentSnapshot<DocumentData> | null = null,
        status?: MeetingStatus
    ): Promise<{
        items: Meeting[];
        nextCursor: QueryDocumentSnapshot<DocumentData> | null;
        hasMore: boolean;
    }> {
        const constraints: QueryConstraint[] = [orderBy('date', 'desc'), firestoreLimit(pageSize + 1)];
        if (status) constraints.push(where('status', '==', status));
        if (cursor) constraints.push(startAfter(cursor));

        const q = tenantQuery('meetings', tenantId, ...constraints);
        const snapshot = await getDocs(q);
        const docs = snapshot.docs;

        const hasMore = docs.length > pageSize;
        const items = docs.slice(0, pageSize).map(d => ({
            id: d.id,
            ...d.data(),
            date: toDate(d.data().date),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Meeting));

        return {
            items,
            nextCursor: hasMore ? docs[pageSize - 1] : null,
            hasMore,
        };
    },

    async get(meetingId: string): Promise<Meeting | null> {
        const docSnap = await getDoc(doc(db, 'meetings', meetingId));
        if (!docSnap.exists()) return null;
        const data = docSnap.data();
        return { id: docSnap.id, ...data, date: toDate(data.date), createdAt: toDate(data.createdAt), updatedAt: toDate(data.updatedAt) } as Meeting;
    },

    async create(data: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
        const docRef = await addDoc(collection(db, 'meetings'), {
            ...data,
            date: Timestamp.fromDate(data.date instanceof Date ? data.date : new Date(data.date)),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        return docRef.id;
    },

    async update(meetingId: string, data: Partial<Meeting>): Promise<void> {
        const { id, createdAt, ...updateData } = data as any;
        await updateDoc(doc(db, 'meetings', meetingId), {
            ...updateData,
            updatedAt: serverTimestamp(),
        });
    },

    async delete(meetingId: string): Promise<void> {
        await deleteDoc(doc(db, 'meetings', meetingId));
    },

    async count(tenantId: string, status?: MeetingStatus): Promise<number> {
        const constraints: QueryConstraint[] = [];
        if (status) constraints.push(where('status', '==', status));
        const q = tenantQuery('meetings', tenantId, ...constraints);
        const snapshot = await getDocs(q);
        return snapshot.size;
    },
};

// ─── Task Service ──────────────────────────────────────────────

export const TaskService = {
    async list(tenantId: string): Promise<Task[]> {
        const q = tenantQuery('tasks', tenantId, orderBy('dueDate', 'asc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            dueDate: toDate(d.data().dueDate),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Task));
    },

    /**
     * ME-07: Paginated list for tasks.
     */
    async listPaginated(
        tenantId: string,
        pageSize = 15,
        cursor: QueryDocumentSnapshot<DocumentData> | null = null,
        status?: TaskStatus
    ): Promise<{
        items: Task[];
        nextCursor: QueryDocumentSnapshot<DocumentData> | null;
        hasMore: boolean;
    }> {
        const constraints: QueryConstraint[] = [orderBy('dueDate', 'asc'), firestoreLimit(pageSize + 1)];
        if (status) constraints.push(where('status', '==', status));
        if (cursor) constraints.push(startAfter(cursor));

        const q = tenantQuery('tasks', tenantId, ...constraints);
        const snapshot = await getDocs(q);
        const docs = snapshot.docs;

        const hasMore = docs.length > pageSize;
        const items = docs.slice(0, pageSize).map(d => ({
            id: d.id,
            ...d.data(),
            dueDate: toDate(d.data().dueDate),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Task));

        return { items, nextCursor: hasMore ? docs[pageSize - 1] : null, hasMore };
    },

    async listByStatus(tenantId: string, status: TaskStatus): Promise<Task[]> {
        const q = tenantQuery('tasks', tenantId, where('status', '==', status));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            dueDate: toDate(d.data().dueDate),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Task));
    },

    async create(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
        const docRef = await addDoc(collection(db, 'tasks'), {
            ...data,
            dueDate: Timestamp.fromDate(data.dueDate instanceof Date ? data.dueDate : new Date(data.dueDate)),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        return docRef.id;
    },

    async update(taskId: string, data: Partial<Task>): Promise<void> {
        const { id, createdAt, ...updateData } = data as any;
        await updateDoc(doc(db, 'tasks', taskId), {
            ...updateData,
            updatedAt: serverTimestamp(),
        });
    },

    async delete(taskId: string): Promise<void> {
        await deleteDoc(doc(db, 'tasks', taskId));
    },

    async stats(tenantId: string) {
        const tasks = await this.list(tenantId);
        return {
            total: tasks.length,
            pending: tasks.filter(t => t.status === 'pending').length,
            inProgress: tasks.filter(t => t.status === 'in_progress').length,
            completed: tasks.filter(t => t.status === 'completed').length,
            overdue: tasks.filter(t => t.status === 'overdue').length,
            byCategory: {
                penal: tasks.filter(t => t.category === 'penal').length,
                laboral: tasks.filter(t => t.category === 'laboral').length,
                medioambiental: tasks.filter(t => t.category === 'medioambiental').length,
                seguridad: tasks.filter(t => t.category === 'seguridad').length,
            },
        };
    },
};

// ─── Training Service ──────────────────────────────────────────

export const TrainingService = {
    async list(tenantId: string): Promise<Training[]> {
        const q = tenantQuery('trainings', tenantId, orderBy('startDate', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            startDate: toDate(d.data().startDate),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Training));
    },

    async create(data: Omit<Training, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
        const docRef = await addDoc(collection(db, 'trainings'), {
            ...data,
            startDate: Timestamp.fromDate(data.startDate instanceof Date ? data.startDate : new Date(data.startDate)),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        return docRef.id;
    },

    async stats(tenantId: string) {
        const trainings = await this.list(tenantId);
        return {
            total: trainings.length,
            active: trainings.filter(t => t.status === 'in_progress' || t.status === 'scheduled').length,
            completed: trainings.filter(t => t.status === 'completed').length,
        };
    },
};

// ─── Risk Service ──────────────────────────────────────────────

export const RiskService = {
    async list(tenantId: string): Promise<Risk[]> {
        const q = tenantQuery('risks', tenantId, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Risk));
    },

    async listCritical(tenantId: string): Promise<Risk[]> {
        const q = tenantQuery('risks', tenantId, where('level', 'in', ['critical', 'high']), where('status', '==', 'open'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Risk));
    },

    async create(data: Omit<Risk, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
        const docRef = await addDoc(collection(db, 'risks'), {
            ...data,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        return docRef.id;
    },
};

// ─── Compliance Service ────────────────────────────────────────

export const ComplianceService = {
    async getHistory(tenantId: string, limitCount = 12): Promise<ComplianceSnapshot[]> {
        const q = tenantQuery('compliance_snapshots', tenantId, orderBy('period', 'asc'), firestoreLimit(limitCount));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            calculatedAt: toDate(d.data().calculatedAt),
        } as ComplianceSnapshot));
    },

    async getLatest(tenantId: string): Promise<ComplianceSnapshot | null> {
        const q = tenantQuery('compliance_snapshots', tenantId, orderBy('period', 'desc'), firestoreLimit(1));
        const snapshot = await getDocs(q);
        if (snapshot.empty) return null;
        const d = snapshot.docs[0];
        return { id: d.id, ...d.data(), calculatedAt: toDate(d.data().calculatedAt) } as ComplianceSnapshot;
    },

    /** Calculate current compliance score from real data */
    async calculateScore(tenantId: string) {
        const [taskStats, trainingStats, meetingCount, risks] = await Promise.all([
            TaskService.stats(tenantId),
            TrainingService.stats(tenantId),
            MeetingService.count(tenantId),
            RiskService.list(tenantId),
        ]);

        const taskScore = taskStats.total > 0
            ? Math.round((taskStats.completed / taskStats.total) * 100)
            : 0;
        const trainingScore = trainingStats.total > 0
            ? Math.round((trainingStats.completed / trainingStats.total) * 100)
            : 0;
        const meetingScore = Math.min(100, meetingCount * 10); // 10 points per meeting, max 100
        const riskPenalty = risks.filter(r => r.level === 'critical').length * 15
            + risks.filter(r => r.level === 'high').length * 8;

        const total = Math.max(0, Math.min(100,
            Math.round((taskScore * 0.3 + trainingScore * 0.35 + meetingScore * 0.2) - riskPenalty + 15)
        ));

        return {
            scores: {
                penal: taskScore,
                laboral: trainingScore,
                ambiental: meetingScore,
                seguridad: Math.max(0, 100 - riskPenalty),
                total,
            },
            tasksCompleted: taskStats.completed,
            tasksTotal: taskStats.total,
            trainingsCompleted: trainingStats.completed,
            trainingsTotal: trainingStats.total,
            meetingsHeld: meetingCount,
            openRisks: risks.filter(r => r.status === 'open').length,
        };
    },
};

// ─── Course Service ────────────────────────────────────────────

export const CourseService = {
    async list(tenantId: string): Promise<Course[]> {
        const q = tenantQuery('courses', tenantId, orderBy('startDate', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            startDate: toDate(d.data().startDate),
            dueDate: toDate(d.data().dueDate),
            createdAt: toDate(d.data().createdAt),
            updatedAt: toDate(d.data().updatedAt),
        } as Course));
    },

    async getModules(courseId: string): Promise<CourseModule[]> {
        const q = query(
            collection(db, `courses/${courseId}/modules`),
            orderBy('order', 'asc'),
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as CourseModule));
    },

    async addModule(courseId: string, module: Omit<CourseModule, 'id'>): Promise<string> {
        const docRef = await addDoc(collection(db, `courses/${courseId}/modules`), module);
        return docRef.id;
    },

    async deleteModule(courseId: string, moduleId: string): Promise<void> {
        await deleteDoc(doc(db, `courses/${courseId}/modules`, moduleId));
    },
};

// ─── Dashboard Stats (aggregated) ──────────────────────────────

export const DashboardService = {
    async getStats(tenantId: string) {
        const [taskStats, trainingStats, meetingCount, scheduledMeetings, risks] = await Promise.all([
            TaskService.stats(tenantId),
            TrainingService.stats(tenantId),
            MeetingService.count(tenantId, 'completed' as MeetingStatus),
            MeetingService.count(tenantId, 'scheduled' as MeetingStatus),
            RiskService.listCritical(tenantId),
        ]);

        return {
            totalMeetings: meetingCount + scheduledMeetings,
            completedMeetings: meetingCount,
            scheduledMeetings,
            ...taskStats,
            totalTasks: taskStats.total,
            pendingTasks: taskStats.pending,
            inProgressTasks: taskStats.inProgress,
            overdueTasks: taskStats.overdue,
            completedTasks: taskStats.completed,
            activeTrainings: trainingStats.active,
            completedTrainings: trainingStats.completed,
            criticalRisks: risks.filter(r => r.level === 'critical').length,
            highRisks: risks.filter(r => r.level === 'high').length,
        };
    },
};

// ─── Tenant Counters ────────────────────────────────────────────
// Uses Firestore COUNT aggregation — O(1), no document reads

export interface TenantCounters {
    meetings: number;
    trainings: number;
    users: number;
    courses: number;
}

export const TenantService = {
    /**
     * Obtiene los counters de un tenant usando COUNT aggregation de Firestore.
     * No descarga documentos — O(1) en costo de lecturas.
     * BUG-01: Fix para counters "—" en empresas/page.tsx
     */
    async getCounters(tenantId: string): Promise<TenantCounters> {
        const tenantFilter = where('tenantId', '==', tenantId);

        const [meetingsSnap, trainingsSnap, usersSnap, coursesSnap] = await Promise.all([
            getCountFromServer(query(collection(db, 'meetings'), tenantFilter)),
            getCountFromServer(query(collection(db, 'trainings'), tenantFilter)),
            getCountFromServer(query(collection(db, 'users'), tenantFilter)),
            getCountFromServer(query(collection(db, 'courses'), tenantFilter)),
        ]);

        return {
            meetings: meetingsSnap.data().count,
            trainings: trainingsSnap.data().count,
            users: usersSnap.data().count,
            courses: coursesSnap.data().count,
        };
    },
};
