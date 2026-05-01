'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { collection, query, getDocs, doc, setDoc, deleteDoc, serverTimestamp, where } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db } from '@/lib/firebase';
import { toast } from '@/lib/toast';
import type { ComplianceCategory } from '@/types';
import type { Course, DemoModule } from '@/lib/academia-data';
import { DEFAULT_COURSES, generateId, extractYouTubeId } from '@/lib/academia-data';
import { useTenant } from './TenantContext';

// ═══════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════

export interface CourseFormData {
    title: string;
    description: string;
    category: ComplianceCategory;
    thumbnail: string;
    instructor: string;
    instructorOrg: string;
    mandatory: boolean;
    status: 'active' | 'upcoming' | 'completed';
    tags: string[];
    startDate: string; // ISO date string
    dueDate: string;
    objectives: string[];
    totalParticipants: number;
    rating: number;
}

export interface ModuleFormData {
    title: string;
    description: string;
    duration: number;
    youtubeUrl: string; // Can be URL or raw ID
}

interface AcademiaContextType {
    courses: Course[];
    loading: boolean;
    addCourse: (data: CourseFormData) => Course;
    updateCourse: (courseId: string, data: Partial<CourseFormData>) => void;
    deleteCourse: (courseId: string) => Promise<void>;
    addModule: (courseId: string, data: ModuleFormData) => DemoModule | null;
    updateModule: (courseId: string, moduleId: string, data: Partial<ModuleFormData>) => void;
    deleteModule: (courseId: string, moduleId: string) => void;
    reorderModules: (courseId: string, fromIndex: number, toIndex: number) => void;
    getCourse: (courseId: string) => Course | undefined;
    resetToDefaults: () => void;
}

const AcademiaContext = createContext<AcademiaContextType | undefined>(undefined);

// ═══════════════════════════════════════════════════════
// SERIALIZATION HELPERS (Dates need special handling)
// ═══════════════════════════════════════════════════════

function serializeCourses(courses: Course[]): string {
    return JSON.stringify(courses, (key, value) => {
        if (value instanceof Date) return { __type: 'Date', value: value.toISOString() };
        return value;
    });
}

function deserializeCourses(json: string): Course[] {
    return JSON.parse(json, (key, value) => {
        if (value && typeof value === 'object' && value.__type === 'Date') return new Date(value.value);
        return value;
    });
}

// ═══════════════════════════════════════════════════════
// PROVIDER
// ═══════════════════════════════════════════════════════

const STORAGE_KEY = 'compliance-pro-academia-courses';

export function AcademiaProvider({ children }: { children: ReactNode }) {
    const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
    const [loading, setLoading] = useState(true);
    
    // ✅ 3NF: Get current tenant for isolation
    let currentTenantId = 'demo-tenant';
    try {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const { selectedTenant } = useTenant();
        if (selectedTenant?.id) currentTenantId = selectedTenant.id;
    } catch {
        // TenantProvider may not be available in some contexts
    }

    // ✅ FIX: Cargar desde Firestore primero, localStorage como fallback
    useEffect(() => {
        async function loadCourses() {
            try {
                if (db) {
                    const coursesRef = collection(db, 'courses');
                    // ✅ 3NF: Filter by tenantId for multi-tenant isolation
                    const snapshot = await getDocs(query(
                        coursesRef,
                        where('tenantId', '==', currentTenantId)
                    ));

                    if (!snapshot.empty) {
                        const firestoreCourses = snapshot.docs.map(d => {
                            const data = d.data();
                            return {
                                ...data,
                                id: d.id,
                                startDate: data.startDate?.toDate?.() || new Date(data.startDate),
                                dueDate: data.dueDate?.toDate?.() || new Date(data.dueDate),
                            } as Course;
                        });
                        setCourses(firestoreCourses);
                        setLoading(false);
                        return;
                    }
                }
            } catch (err) {
                console.warn('Firestore unavailable for courses, trying localStorage:', err);
            }

            // Fallback: localStorage
            try {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const parsed = deserializeCourses(stored);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        setCourses(parsed);
                    }
                }
            } catch (err) {
                console.warn('Error loading Academia data from localStorage:', err);
            }
            setLoading(false);
        }
        loadCourses();
    }, []);

    // Persist to localStorage como cache local
    useEffect(() => {
        if (!loading) {
            try {
                localStorage.setItem(STORAGE_KEY, serializeCourses(courses));
            } catch (err) {
                console.warn('Error saving Academia data to localStorage:', err);
            }
        }
    }, [courses, loading]);

    // ── CRUD Operations ──

    const addCourse = useCallback((data: CourseFormData): Course => {
        const newCourse: Course = {
            id: generateId('course'),
            title: data.title,
            description: data.description,
            category: data.category,
            thumbnail: data.thumbnail || '📚',
            instructor: data.instructor,
            instructorOrg: data.instructorOrg,
            totalDuration: 0,
            modules: [],
            totalParticipants: data.totalParticipants || 0,
            completedParticipants: 0,
            rating: data.rating || 0,
            mandatory: data.mandatory,
            status: data.status,
            tags: data.tags,
            startDate: new Date(data.startDate),
            dueDate: new Date(data.dueDate),
            objectives: data.objectives.filter(o => o.trim() !== ''),
            // ✅ 3NF: Required fields from unified type
            tenantId: currentTenantId,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        // ✅ 3NF: Persist to Firestore with tenantId
        if (db) {
            setDoc(doc(db, 'courses', newCourse.id), {
                ...newCourse,
                tenantId: currentTenantId,
                startDate: new Date(data.startDate),
                dueDate: new Date(data.dueDate),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            }).catch(err => console.error('Error saving course to Firestore:', err));
        }

        setCourses(prev => [...prev, newCourse]);
        toast.success(`Curso "${data.title}" creado`);
        return newCourse;
    }, []);

    const updateCourse = useCallback((courseId: string, data: Partial<CourseFormData>) => {
        setCourses(prev => prev.map(course => {
            if (course.id !== courseId) return course;
            return {
                ...course,
                ...(data.title !== undefined && { title: data.title }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.category !== undefined && { category: data.category }),
                ...(data.thumbnail !== undefined && { thumbnail: data.thumbnail }),
                ...(data.instructor !== undefined && { instructor: data.instructor }),
                ...(data.instructorOrg !== undefined && { instructorOrg: data.instructorOrg }),
                ...(data.mandatory !== undefined && { mandatory: data.mandatory }),
                ...(data.status !== undefined && { status: data.status }),
                ...(data.tags !== undefined && { tags: data.tags }),
                ...(data.startDate !== undefined && { startDate: new Date(data.startDate) }),
                ...(data.dueDate !== undefined && { dueDate: new Date(data.dueDate) }),
                ...(data.objectives !== undefined && { objectives: data.objectives.filter(o => o.trim() !== '') }),
                ...(data.totalParticipants !== undefined && { totalParticipants: data.totalParticipants }),
                ...(data.rating !== undefined && { rating: data.rating }),
            };
        }));
    }, []);

    const deleteCourse = useCallback(async (courseId: string) => {
        try {
            // ✅ IM-01: Cascade delete — borra course + modules subcollection + enrollments
            const firebaseAuth = getAuth();
            const idToken = await firebaseAuth.currentUser?.getIdToken();

            if (idToken) {
                const res = await fetch(`/api/courses/${courseId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${idToken}` },
                });
                if (!res.ok) {
                    console.error('[deleteCourse] API error:', await res.text());
                }
            } else {
                // Fallback: solo borra el doc principal si no hay token
                // (e.g. modo demo sin Firebase Auth real)
                if (db) {
                    await deleteDoc(doc(db, 'courses', courseId));
                }
            }
        } catch (err) {
            console.error('Error deleting course:', err);
        }

        setCourses(prev => prev.filter(c => c.id !== courseId));
        toast.success('Curso eliminado');
    }, []);

    const addModule = useCallback((courseId: string, data: ModuleFormData): DemoModule | null => {
        const youtubeId = extractYouTubeId(data.youtubeUrl);
        const newModule: DemoModule = {
            id: generateId('mod'),
            title: data.title,
            description: data.description,
            duration: data.duration,
            youtubeId,
            completed: false,
        };

        let result: DemoModule | null = null;
        setCourses(prev => prev.map(course => {
            if (course.id !== courseId) return course;
            const updated = {
                ...course,
                modules: [...course.modules, newModule],
                totalDuration: course.totalDuration + data.duration,
            };
            result = newModule;
            return updated;
        }));
        return result;
    }, []);

    const updateModule = useCallback((courseId: string, moduleId: string, data: Partial<ModuleFormData>) => {
        setCourses(prev => prev.map(course => {
            if (course.id !== courseId) return course;
            let durationDiff = 0;
            const updatedModules = course.modules.map(mod => {
                if (mod.id !== moduleId) return mod;
                if (data.duration !== undefined) durationDiff = data.duration - mod.duration;
                return {
                    ...mod,
                    ...(data.title !== undefined && { title: data.title }),
                    ...(data.description !== undefined && { description: data.description }),
                    ...(data.duration !== undefined && { duration: data.duration }),
                    ...(data.youtubeUrl !== undefined && { youtubeId: extractYouTubeId(data.youtubeUrl) }),
                };
            });
            return {
                ...course,
                modules: updatedModules,
                totalDuration: course.totalDuration + durationDiff,
            };
        }));
    }, []);

    const deleteModule = useCallback((courseId: string, moduleId: string) => {
        setCourses(prev => prev.map(course => {
            if (course.id !== courseId) return course;
            const removedModule = course.modules.find(m => m.id === moduleId);
            return {
                ...course,
                modules: course.modules.filter(m => m.id !== moduleId),
                totalDuration: course.totalDuration - (removedModule?.duration || 0),
            };
        }));
    }, []);

    const reorderModules = useCallback((courseId: string, fromIndex: number, toIndex: number) => {
        setCourses(prev => prev.map(course => {
            if (course.id !== courseId) return course;
            const modules = [...course.modules];
            const [moved] = modules.splice(fromIndex, 1);
            modules.splice(toIndex, 0, moved);
            return { ...course, modules };
        }));
    }, []);

    const getCourse = useCallback((courseId: string): Course | undefined => {
        return courses.find(c => c.id === courseId);
    }, [courses]);

    const resetToDefaults = useCallback(() => {
        setCourses(DEFAULT_COURSES);
        localStorage.removeItem(STORAGE_KEY);
    }, []);

    return (
        <AcademiaContext.Provider value={{
            courses,
            loading,
            addCourse,
            updateCourse,
            deleteCourse,
            addModule,
            updateModule,
            deleteModule,
            reorderModules,
            getCourse,
            resetToDefaults,
        }}>
            {children}
        </AcademiaContext.Provider>
    );
}

export function useAcademia() {
    const context = useContext(AcademiaContext);
    if (context === undefined) {
        throw new Error('useAcademia must be used within an AcademiaProvider');
    }
    return context;
}
