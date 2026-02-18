'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield,
    LayoutDashboard,
    ClipboardCheck,
    BookOpen,
    FileText,
    BookMarked,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronDown,
    User
} from 'lucide-react';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Onboarding', href: '/dashboard/onboarding', icon: ClipboardCheck },
    { name: 'Bitácora', href: '/dashboard/bitacora', icon: BookOpen },
    { name: 'Academia', href: '/dashboard/academia', icon: BookMarked },
    { name: 'Reportes', href: '/dashboard/reportes', icon: FileText },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, userProfile, signOut } = useAuth();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
            {/* Mobile sidebar backdrop */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside
                className={`
                    fixed top-0 left-0 z-50 h-full w-72 
                    bg-white border-r border-slate-200/80 shadow-lg
                    transform transition-transform duration-300 ease-in-out
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                    lg:translate-x-0 lg:shadow-none
                `}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-900 to-primary-700 rounded-xl flex items-center justify-center shadow-md">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-slate-900">Compliance Pro</h1>
                            <p className="text-xs text-slate-400">{process.env.NEXT_PUBLIC_COMPANY_NAME}</p>
                        </div>
                        {/* Close button mobile */}
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="ml-auto p-1.5 rounded-lg hover:bg-slate-100 lg:hidden transition-colors"
                        >
                            <X className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
                        <p className="px-4 mb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            Menú Principal
                        </p>
                        {navigation.map((item) => {
                            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`
                                        flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                                        ${isActive
                                            ? 'bg-gradient-to-r from-primary-900 to-primary-700 text-white shadow-lg shadow-primary-900/25'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }
                                    `}
                                >
                                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                    <span>{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User section */}
                    <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                        <button
                            onClick={() => setUserMenuOpen(!userMenuOpen)}
                            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white transition-colors"
                        >
                            {user?.photoURL ? (
                                <img
                                    src={user.photoURL}
                                    alt={user.displayName || 'User'}
                                    className="w-10 h-10 rounded-full ring-2 ring-white shadow-sm"
                                />
                            ) : (
                                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center ring-2 ring-white shadow-sm">
                                    <User className="w-5 h-5 text-primary-900" />
                                </div>
                            )}
                            <div className="flex-1 text-left min-w-0">
                                <p className="text-sm font-semibold text-slate-900 truncate">
                                    {user?.displayName || 'Usuario'}
                                </p>
                                <p className="text-xs text-slate-400 truncate">{userProfile?.role === 'super_admin' ? 'Administrador' : userProfile?.role || 'user'}</p>
                            </div>
                            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                            {userMenuOpen && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-2 space-y-1 overflow-hidden"
                                >
                                    <Link
                                        href="/dashboard/settings"
                                        className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-600 hover:bg-white hover:text-slate-900 transition-colors"
                                    >
                                        <Settings className="w-4 h-4" />
                                        <span className="text-sm">Configuración</span>
                                    </Link>
                                    <button
                                        onClick={handleSignOut}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span className="text-sm">Cerrar sesión</span>
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className="lg:pl-72 min-h-screen">
                {/* Top bar */}
                <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
                    <div className="flex items-center justify-between px-4 py-4 lg:px-8">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <Menu className="w-6 h-6 text-slate-700" />
                        </button>

                        <div className="flex-1 lg:flex-none">
                            <h2 className="text-xl font-bold text-slate-900">
                                {navigation.find(item => pathname === item.href || pathname?.startsWith(item.href + '/'))?.name || 'Dashboard'}
                            </h2>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-medium text-slate-900">{user?.displayName}</p>
                                <p className="text-xs text-slate-500">{user?.email}</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
