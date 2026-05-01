'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import { maskRut } from '@/lib/crypto';
import { useAuth } from '@/contexts/AuthContext';
import { ElguetaLogoCompact } from '@/components/ElguetaLogo';
import Link from 'next/link';
import {
    LayoutDashboard,
    FileCheck,
    Calendar,
    GraduationCap,
    BarChart3,
    Settings,
    LogOut,
    Bell,
    Menu,
    X,
    Shield,
    Building2,
    ChevronDown,
    Check,
    Plus,
    ArrowLeft,
} from 'lucide-react';

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const { selectedTenant, tenants, selectTenant, clearSelection } = useTenant();
    const { signOut } = useAuth();
    const [loggingOut, setLoggingOut] = useState(false);
    const router = useRouter();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [tenantDropdownOpen, setTenantDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Si no hay tenant seleccionado, redirigir a /empresas
    useEffect(() => {
        if (!selectedTenant) {
            // Use window.location for more reliable redirect
            window.location.href = '/empresas';
        }
    }, [selectedTenant]);

    // Cerrar dropdown cuando se hace click fuera
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setTenantDropdownOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Onboarding', href: '/dashboard/onboarding', icon: FileCheck },
        { name: 'Bitácora', href: '/dashboard/bitacora', icon: Calendar },
        { name: 'Academia', href: '/dashboard/academia', icon: GraduationCap },
        { name: 'Reportes', href: '/dashboard/reportes', icon: BarChart3 },
        { name: 'Configuración', href: '/dashboard/config', icon: Settings },
    ];

    if (!selectedTenant) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 gap-4">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
                <p className="text-slate-500 text-sm">Redirigiendo al selector de empresas...</p>
                <a href="/empresas" className="text-primary-600 hover:underline text-sm font-medium">
                    Ir al selector de empresas →
                </a>
            </div>
        );
    }

    const handleSwitchTenant = (tenantId: string) => {
        selectTenant(tenantId);
        setTenantDropdownOpen(false);
    };

    const handleLogout = async () => {
        const confirmed = window.confirm('¿Estás seguro de que deseas cerrar sesión?');
        if (!confirmed) return;
        try {
            setLoggingOut(true);
            clearSelection();
            await signOut();
            router.push('/login');
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
            setLoggingOut(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 h-full w-72 bg-white border-r border-slate-200/60 z-50 
                           transform transition-transform duration-300 shadow-xl lg:shadow-none
                           ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <ElguetaLogoCompact />
                        </div>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <X className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>

                    {/* Selected Tenant Info - Sidebar */}
                    <div className="px-4 py-4 border-b border-slate-100">
                        <div className="bg-primary-50/70 rounded-xl p-3">
                            <div className="flex items-center gap-2 mb-1">
                                <Building2 className="w-4 h-4 text-primary-600" />
                                <span className="text-xs font-medium text-primary-600 uppercase tracking-wider">Empresa Actual</span>
                            </div>
                            <p className="font-bold text-slate-900 text-sm truncate">{selectedTenant.name}</p>
                            <p className="text-xs text-slate-500">{maskRut(selectedTenant.rut)}</p>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                        <p className="px-3 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Menú Principal
                        </p>
                        {navigation.map((item) => {
                            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                                        ${isActive
                                            ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/25'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                >
                                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                    <span>{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Bottom Actions */}
                    <div className="p-4 border-t border-slate-100 space-y-1">
                        <button
                            onClick={() => {
                                clearSelection();
                                router.push('/empresas');
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium 
                                     text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
                        >
                            <ArrowLeft className="w-5 h-5 text-slate-400" />
                            Cambiar Empresa
                        </button>
                        <button
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium 
                                     text-red-600 hover:bg-red-50 hover:text-red-700 transition-all
                                     disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <LogOut className="w-5 h-5" />
                            {loggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:pl-72 min-h-screen">
                {/* Top Bar */}
                <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/60">
                    <div className="flex items-center justify-between px-4 py-3 lg:px-8">
                        {/* Left: Menu + Page title */}
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
                            >
                                <Menu className="w-6 h-6 text-slate-600" />
                            </button>
                            <h2 className="text-lg font-bold text-slate-900">
                                {navigation.find(item => pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href)))?.name || 'Dashboard'}
                            </h2>
                        </div>

                        {/* Center: Tenant Selector Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setTenantDropdownOpen(!tenantDropdownOpen)}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 
                                         border border-slate-200 transition-all duration-200 max-w-xs"
                            >
                                <Building2 className="w-4 h-4 text-primary-600 flex-shrink-0" />
                                <span className="text-sm font-medium text-slate-900 truncate hidden sm:block">
                                    {selectedTenant.name}
                                </span>
                                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0 ${tenantDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown */}
                            {tenantDropdownOpen && (
                                <div className="absolute right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 top-full mt-2 w-80 
                                              bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 
                                              overflow-hidden animate-slide-up">
                                    <div className="p-3 border-b border-slate-100">
                                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                            Cambiar Empresa
                                        </p>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto py-1">
                                        {tenants.filter(t => t.status === 'active').map((tenant) => (
                                            <button
                                                key={tenant.id}
                                                onClick={() => handleSwitchTenant(tenant.id)}
                                                className={`w-full flex items-center gap-3 px-4 py-3 text-left 
                                                          hover:bg-slate-50 transition-colors
                                                          ${tenant.id === selectedTenant.id ? 'bg-primary-50' : ''}`}
                                            >
                                                <div className="p-1.5 bg-slate-100 rounded-lg flex-shrink-0">
                                                    <Building2 className="w-4 h-4 text-slate-600" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-slate-900 truncate">
                                                        {tenant.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {tenant.industry} • {tenant.city}
                                                    </p>
                                                </div>
                                                {tenant.id === selectedTenant.id && (
                                                    <Check className="w-5 h-5 text-primary-600 flex-shrink-0" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="p-2 border-t border-slate-100">
                                        <button
                                            onClick={() => {
                                                setTenantDropdownOpen(false);
                                                clearSelection();
                                                router.push('/empresas');
                                            }}
                                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm 
                                                     text-slate-600 hover:bg-slate-50 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                            Ver todas las empresas
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right: Notifications + Logout */}
                        <div className="flex items-center gap-1">
                            <button className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors">
                                <Bell className="w-5 h-5 text-slate-600" />
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                            </button>
                            <button
                                onClick={handleLogout}
                                disabled={loggingOut}
                                className="p-2 rounded-lg hover:bg-red-50 transition-colors group
                                         disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Cerrar Sesión"
                            >
                                <LogOut className="w-5 h-5 text-slate-400 group-hover:text-red-600 transition-colors" />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-4 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
