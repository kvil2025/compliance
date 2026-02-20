'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    User,
    signInWithPopup,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    GoogleAuthProvider
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, getDocs } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { UserProfile, UserRole } from '@/types';

// ═══════════════════════════════════════════════════════════
// 🔒 EMAILS AUTORIZADOS (respaldo hardcodeado)
// Los emails principales siempre tendrán acceso aunque
// Firestore falle. Para agregar más usuarios, usa la
// colección 'authorized_emails' en Firestore.
// ═══════════════════════════════════════════════════════════
const HARDCODED_AUTHORIZED_EMAILS: Record<string, UserRole> = {
    'cristian.avila@geologgia.cl': UserRole.SUPER_ADMIN,
    'alejandraoelgueta556@gmail.com': UserRole.SUPER_ADMIN,
    'cavilacisternas@icloud.com': UserRole.SUPER_ADMIN,
};

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    loading: boolean;
    authError: string | null;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userProfile: null,
    loading: true,
    authError: null,
    signInWithGoogle: async () => { },
    signOut: async () => { },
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
 * Primero revisa Firestore (colección 'authorized_emails'),
 * luego el respaldo hardcodeado.
 */
async function checkEmailAuthorized(email: string): Promise<{ authorized: boolean; role: UserRole }> {
    const normalizedEmail = email.toLowerCase().trim();

    // 1. Verificar en Firestore (colección 'authorized_emails')
    try {
        const emailDoc = await getDoc(doc(db, 'authorized_emails', normalizedEmail));
        if (emailDoc.exists()) {
            const data = emailDoc.data();
            return {
                authorized: data.active !== false, // activo por defecto
                role: (data.role as UserRole) || UserRole.USER,
            };
        }
    } catch (error) {
        console.warn('Error checking Firestore authorized_emails, falling back to hardcoded list:', error);
    }

    // 2. Verificar en lista hardcodeada
    if (normalizedEmail in HARDCODED_AUTHORIZED_EMAILS) {
        return {
            authorized: true,
            role: HARDCODED_AUTHORIZED_EMAILS[normalizedEmail],
        };
    }

    // 3. No autorizado
    return { authorized: false, role: UserRole.USER };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState<string | null>(null);


    useEffect(() => {
        // Safety timeout: never stay in loading state for more than 5 seconds
        const timeout = setTimeout(() => {
            setLoading(false);
        }, 5000);

        let unsubscribe: () => void;

        try {
            unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
                clearTimeout(timeout);

                if (firebaseUser) {
                    const email = firebaseUser.email || '';

                    try {
                        // 🔒 Verificar si el email está autorizado
                        const { authorized, role } = await checkEmailAuthorized(email);

                        if (!authorized) {
                            // Email NO autorizado → cerrar sesión inmediatamente
                            console.warn(`Acceso denegado para: ${email}`);
                            await firebaseSignOut(auth);
                            setUser(null);
                            setUserProfile(null);
                            setAuthError('Tu cuenta no está autorizada para acceder a esta aplicación. Contacta al administrador.');
                            setLoading(false);
                            return;
                        }

                        // Email autorizado → continuar normalmente
                        setAuthError(null);
                        setUser(firebaseUser);

                        // Fetch user profile from Firestore
                        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                        if (userDoc.exists()) {
                            const existingProfile = userDoc.data() as UserProfile;
                            // Actualizar rol si cambió en la lista autorizada
                            if (existingProfile.role !== role) {
                                await setDoc(doc(db, 'users', firebaseUser.uid), {
                                    ...existingProfile,
                                    role: role,
                                    updatedAt: serverTimestamp(),
                                }, { merge: true });
                                existingProfile.role = role;
                            }
                            setUserProfile(existingProfile);
                        } else {
                            // Create new user profile con el rol asignado
                            const newProfile: UserProfile = {
                                uid: firebaseUser.uid,
                                email: email,
                                displayName: firebaseUser.displayName || '',
                                photoURL: firebaseUser.photoURL || '',
                                role: role,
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
                        // Still set user even if Firestore fails
                        setUser(firebaseUser);
                    }
                } else {
                    setUser(null);
                    setUserProfile(null);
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
            provider.setCustomParameters({
                prompt: 'select_account'
            });
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error('Error signing in with Google:', error);
            throw error;
        }
    };

    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
            setUser(null);
            setUserProfile(null);
            setAuthError(null);
        } catch (error) {
            console.error('Error signing out:', error);
            throw error;
        }
    };



    const value = {
        user,
        userProfile,
        loading,
        authError,
        signInWithGoogle,
        signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
