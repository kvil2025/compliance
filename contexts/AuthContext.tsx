'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    User,
    signInWithPopup,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    GoogleAuthProvider
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection } from 'firebase/firestore';
import { z } from 'zod';
import { auth, db } from '@/lib/firebase';
import { UserProfile, UserRole } from '@/types';

// ═══════════════════════════════════════════════════════════
// 🔒 EMAILS AUTORIZADOS (SUPER ADMINS)
// Carga dinámica de emails de super admins autorizados desde
// variables de entorno para evitar credenciales hardcodeadas.
// ═══════════════════════════════════════════════════════════
const getAuthorizedSuperAdmins = (): string[] => {
    const envAdmins = process.env.NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS || '';
    return envAdmins.split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
};

// 🔐 Schema de validación para leads (parche M-2)
const demoLeadSchema = z.object({
    name: z.string().min(2).max(100).trim(),
    email: z.string().email().max(200).trim(),
    company: z.string().max(200).trim().optional(),
});

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    loading: boolean;
    authError: string | null;
    demoMode: boolean;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
    enableDemoMode: () => void;
    registerDemoLead: (data: { name: string; email: string; company?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userProfile: null,
    loading: true,
    authError: null,
    demoMode: false,
    signInWithGoogle: async () => { },
    signOut: async () => { },
    enableDemoMode: () => { },
    registerDemoLead: async () => { },
});

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

/**
 * Verifica si un email está autorizado para acceder al sistema.
 */
async function checkEmailAuthorized(email: string): Promise<{ authorized: boolean; role: UserRole }> {
    const normalizedEmail = email.toLowerCase().trim();

    try {
        const emailDoc = await getDoc(doc(db, 'authorized_emails', normalizedEmail));
        if (emailDoc.exists()) {
            const data = emailDoc.data();
            return {
                authorized: data.active !== false,
                role: (data.role as UserRole) || UserRole.USER,
            };
        }
    } catch (error) {
        console.warn('Error checking Firestore authorized_emails, falling back to environment config:', error);
    }

    const superAdmins = getAuthorizedSuperAdmins();
    if (superAdmins.includes(normalizedEmail)) {
        return {
            authorized: true,
            role: UserRole.SUPER_ADMIN,
        };
    }

    return { authorized: false, role: UserRole.USER };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState<string | null>(null);
    const [demoMode, setDemoMode] = useState(false);

    useEffect(() => {
        // Aumentado a 15 segundos con logs de advertencia para evitar falsos negativos en conexiones lentas
        const timeout = setTimeout(() => {
            console.warn('Auth state listener timeout: Firebase Auth took longer than 15s to respond.');
            setLoading(false);
        }, 15000);
        let unsubscribe: () => void;

        try {
            unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
                clearTimeout(timeout);

                if (firebaseUser) {
                    const email = firebaseUser.email || '';

                    try {
                        const { authorized, role } = await checkEmailAuthorized(email);

                        if (!authorized) {
                            console.warn(`Acceso denegado para: ${email}`);
                            await firebaseSignOut(auth);
                            setUser(null);
                            setUserProfile(null);
                            setAuthError('Tu cuenta no está autorizada para acceder a esta aplicación. Contacta al administrador.');
                            document.cookie = '__session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; Secure; SameSite=Strict';
                            setLoading(false);
                            return;
                        }

                        setAuthError(null);
                        setUser(firebaseUser);

                        // Sincronizar token de sesión en la cookie cliente
                        try {
                            const token = await firebaseUser.getIdToken();
                            document.cookie = `__session=${token}; path=/; max-age=3600; Secure; SameSite=Strict`;
                        } catch (cookieErr) {
                            console.error('Error setting session cookie:', cookieErr);
                        }

                        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                        if (userDoc.exists()) {
                            const existingProfile = userDoc.data() as UserProfile;
                            if (existingProfile.role !== role) {
                                await setDoc(doc(db, 'users', firebaseUser.uid), {
                                    ...existingProfile,
                                    role,
                                    updatedAt: serverTimestamp(),
                                }, { merge: true });
                                existingProfile.role = role;
                            }
                            setUserProfile(existingProfile);
                        } else {
                            const newProfile: UserProfile = {
                                uid: firebaseUser.uid,
                                email,
                                displayName: firebaseUser.displayName || '',
                                photoURL: firebaseUser.photoURL || '',
                                role,
                                tenantId: '',
                                createdAt: new Date(),
                                updatedAt: new Date(),
                            };
                            await setDoc(doc(db, 'users', firebaseUser.uid), {
                                ...newProfile,
                                createdAt: serverTimestamp(),
                                updatedAt: serverTimestamp(),
                            });
                            setUserProfile(newProfile);
                        }
                    } catch (error) {
                        console.error('Error processing user auth:', error);
                        setUser(firebaseUser);
                    }
                } else {
                    setUser(null);
                    setUserProfile(null);
                    // Limpiar la cookie de sesión de Firebase
                    document.cookie = '__session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; Secure; SameSite=Strict';
                }

                setLoading(false);
            });
        } catch (error) {
            console.error('Error setting up auth listener:', error);
            clearTimeout(timeout);
            setLoading(false);
        }

        return () => {
            clearTimeout(timeout);
            if (unsubscribe) unsubscribe();
        };
    }, []);

    const signInWithGoogle = async () => {
        try {
            setAuthError(null);
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error('Error signing in with Google:', error);
            throw error;
        }
    };

    const signOut = async () => {
        try {
            if (demoMode) {
                setDemoMode(false);
                setUser(null);
                setUserProfile(null);
                // Limpiar la cookie de sesión demo
                document.cookie = 'demo_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; Secure; SameSite=Strict';
                return;
            }
            await firebaseSignOut(auth);
            setUser(null);
            setUserProfile(null);
            setAuthError(null);
            // Limpiar la cookie de sesión de Firebase
            document.cookie = '__session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; Secure; SameSite=Strict';
        } catch (error) {
            console.error('Error signing out:', error);
            throw error;
        }
    };

    const enableDemoMode = () => {
        // 🔐 PARCHE C-2: UID único por sesión + rol mínimo necesario (USER, no SUPER_ADMIN)
        const sessionId = `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

        const mockUser = {
            uid: sessionId,
            email: 'demo@compliance-pro.cl',
            displayName: 'Usuario Demo',
            photoURL: '',
        } as User;

        const mockProfile: UserProfile = {
            uid: sessionId,
            email: 'demo@compliance-pro.cl',
            displayName: 'Usuario Demo',
            photoURL: '',
            role: UserRole.USER,  // Solo lectura — no SUPER_ADMIN
            tenantId: 'demo-tenant',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        // Guardar la cookie de sesión demo
        document.cookie = 'demo_session=true; path=/; max-age=3600; Secure; SameSite=Strict';

        setDemoMode(true);
        setUser(mockUser);
        setUserProfile(mockProfile);
        setLoading(false);
        setAuthError(null);
    };

    const registerDemoLead = async (data: { name: string; email: string; company?: string }) => {
        try {
            // 🔐 PARCHE M-2: Validar con Zod antes de escribir en Firestore
            const validated = demoLeadSchema.parse(data);
            const leadRef = collection(db, 'demo_requests');
            await setDoc(doc(leadRef), {
                ...validated,
                timestamp: serverTimestamp(),
                source: 'login_page_demo_btn',
            });
        } catch (error) {
            console.error('Error saving demo lead:', error);
            // Silent fail — el acceso demo no depende del guardado
        }
    };

    const value = {
        user,
        userProfile,
        loading,
        authError,
        demoMode,
        signInWithGoogle,
        signOut,
        enableDemoMode,
        registerDemoLead,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
