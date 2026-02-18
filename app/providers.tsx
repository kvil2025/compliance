'use client';

import { AuthProvider } from '@/contexts/AuthContext';
import { TenantProvider } from '@/contexts/TenantContext';
import { AcademiaProvider } from '@/contexts/AcademiaContext';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <TenantProvider>
                <AcademiaProvider>
                    {children}
                </AcademiaProvider>
            </TenantProvider>
        </AuthProvider>
    );
}
