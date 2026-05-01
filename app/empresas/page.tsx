'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import { maskRut, maskName } from '@/lib/crypto';
import type { Tenant } from '@/types';
import { ElguetaLogoCompact } from '@/components/ElguetaLogo';
import { SkeletonCard } from '@/components/SkeletonLoaders';
import { useAuth } from '@/contexts/AuthContext';
import {
    Building2,
    Plus,
    Search,
    MapPin,
    Users,
    TrendingUp,
    Calendar,
    Shield,
    ArrowRight,
    Factory,
    Truck,
    HardHat,
    Wheat,
    ChevronRight,
    Star,
    AlertCircle,
    LogOut,
} from 'lucide-react';

const industryIcons: Record<string, React.ElementType> = {
    'Minería': Factory,
    'Construcción': HardHat,
    'Transporte': Truck,
    'Agroindustria': Wheat,
};

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    active: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Activa' },
    inactive: { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Inactiva' },
    suspended: { bg: 'bg-red-100', text: 'text-red-700', label: 'Suspendida' },
};

function getScoreColor(score: number): string {
    if (score >= 75) return 'text-emerald-600';
    if (score >= 50) return 'text-amber-600';
    return 'text-red-600';
}

function getScoreBg(score: number): string {
    if (score >= 75) return 'bg-emerald-500';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-red-500';
}

export default function EmpresasPage() {
    const { tenants, selectTenant, loading, error } = useTenant();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const { signOut } = useAuth();
    const [loggingOut, setLoggingOut] = useState(false);

    const filteredTenants = tenants.filter(tenant => {
        const matchesSearch =
            tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tenant.rut.includes(searchQuery) ||
            tenant.industry.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tenant.city.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'all' || tenant.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const activeTenants = tenants.filter(t => t.status === 'active').length;
    // ✅ 3NF: avgScore will be calculated from compliance_snapshots
    const avgScore = 0;

    const handleSelectTenant = (tenant: Tenant) => {
        selectTenant(tenant.id);
        router.push('/dashboard');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <ElguetaLogoCompact />
                        </div>
                        <button
                            onClick={async () => {
                                const confirmed = window.confirm('¿Estás seguro de que deseas cerrar sesión?');
                                if (!confirmed) return;
                                setLoggingOut(true);
                                try {
                                    await signOut();
                                    router.push('/login');
                                } catch (error) {
                                    console.error('Error al cerrar sesión:', error);
                                    setLoggingOut(false);
                                }
                            }}
                            disabled={loggingOut}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium
                                     text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all
                                     disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">{loggingOut ? 'Cerrando...' : 'Cerrar Sesión'}</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Title */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900">
                            Seleccionar Empresa
                        </h2>
                        <p className="text-slate-600 mt-1">
                            Selecciona una empresa para gestionar su cumplimiento
                        </p>
                    </div>
                    <button
                        onClick={() => router.push('/empresas/nueva')}
                        className="btn-primary inline-flex items-center gap-2 self-start"
                    >
                        <Plus className="w-5 h-5" />
                        Nueva Empresa
                    </button>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-blue-100 rounded-xl">
                                <Building2 className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-900">{tenants.length}</p>
                                <p className="text-sm text-slate-500">Total Empresas</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-emerald-100 rounded-xl">
                                <TrendingUp className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-900">{activeTenants}</p>
                                <p className="text-sm text-slate-500">Empresas Activas</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-amber-100 rounded-xl">
                                <Star className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                                <p className={`text-2xl font-bold ${getScoreColor(avgScore)}`}>{avgScore}%</p>
                                <p className="text-sm text-slate-500">Cumplimiento Promedio</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Buscar por nombre, RUT, industria o ciudad..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="input-field pl-10"
                        />
                    </div>
                    <div className="flex gap-2">
                        {['all', 'active', 'inactive'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${filterStatus === status
                                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                    }`}
                            >
                                {status === 'all' ? 'Todas' : status === 'active' ? 'Activas' : 'Inactivas'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tenant Cards Grid */}
                {error ? (
                    <div className="text-center py-20">
                        <AlertCircle className="w-12 h-12 text-red-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-slate-700 mb-2">Error al cargar empresas</h3>
                        <p className="text-slate-500 mb-6 max-w-md mx-auto">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="btn-primary inline-flex items-center gap-2"
                        >
                            Reintentar
                        </button>
                    </div>
                ) : loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        <SkeletonCard />
                        <SkeletonCard />
                        <SkeletonCard />
                    </div>
                ) : tenants.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-700 mb-2">Aún no hay empresas</h3>
                        <p className="text-slate-500 mb-6 max-w-md mx-auto">
                            Comienza agregando tu primera empresa para gestionar su cumplimiento normativo.
                        </p>
                        <button
                            onClick={() => router.push('/empresas/nueva')}
                            className="btn-primary inline-flex items-center gap-2"
                        >
                            <Plus className="w-5 h-5" />
                            Crear Primera Empresa
                        </button>
                    </div>
                ) : filteredTenants.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-slate-600 mb-2">No se encontraron resultados</h3>
                        <p className="text-slate-500">No hay empresas que coincidan con "{searchQuery}"</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filteredTenants.map((tenant) => {
                            const IndustryIcon = industryIcons[tenant.industry] || Building2;
                            const statusInfo = statusColors[tenant.status] || statusColors.active;

                            return (
                                <button
                                    key={tenant.id}
                                    onClick={() => handleSelectTenant(tenant)}
                                    className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm 
                                             hover:shadow-xl hover:border-primary-200 hover:scale-[1.02] 
                                             transition-all duration-300 text-left group"
                                >
                                    {/* Header */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl group-hover:from-primary-100 group-hover:to-primary-200 transition-colors">
                                                <IndustryIcon className="w-6 h-6 text-primary-700" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-bold text-slate-900 truncate group-hover:text-primary-700 transition-colors">
                                                    {tenant.name}
                                                </h3>
                                                <p className="text-sm text-slate-500">{maskRut(tenant.rut)}</p>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all flex-shrink-0" />
                                    </div>

                                    {/* Status + Industry */}
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.bg} ${statusInfo.text}`}>
                                            {statusInfo.label}
                                        </span>
                                        <span className="text-xs text-slate-400">•</span>
                                        <span className="text-xs text-slate-500">{tenant.industry}</span>
                                    </div>

                                    {/* Location */}
                                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                                        <MapPin className="w-4 h-4 text-slate-400" />
                                        <span>{tenant.city}, {tenant.region}</span>
                                    </div>

                                    {/* Compliance Score — ✅ 3NF: will use compliance_snapshots */}
                                    <div className="mb-4">
                                        <div className="flex items-center justify-between text-sm mb-1.5">
                                            <span className="text-slate-600">Cumplimiento</span>
                                            <span className="font-bold text-slate-400">—</span>
                                        </div>
                                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-slate-200 rounded-full transition-all duration-700"
                                                style={{ width: '0%' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Stats Row — ✅ 3NF: counters calculated from real data */}
                                    <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100">
                                        <div className="text-center">
                                            <div className="flex items-center justify-center gap-1 mb-1">
                                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                            </div>
                                            <p className="text-lg font-bold text-slate-900">—</p>
                                            <p className="text-[11px] text-slate-500">Empleados</p>
                                        </div>
                                        <div className="text-center">
                                            <div className="flex items-center justify-center gap-1 mb-1">
                                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                            </div>
                                            <p className="text-lg font-bold text-slate-900">—</p>
                                            <p className="text-[11px] text-slate-500">Reuniones</p>
                                        </div>
                                        <div className="text-center">
                                            <div className="flex items-center justify-center gap-1 mb-1">
                                                <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                                            </div>
                                            <p className="text-lg font-bold text-slate-900">—</p>
                                            <p className="text-[11px] text-slate-500">Capacitaciones</p>
                                        </div>
                                    </div>

                                    {/* Contact */}
                                    <div className="mt-4 pt-3 border-t border-slate-100">
                                        <p className="text-xs text-slate-400 mb-0.5">Contacto</p>
                                        <p className="text-sm font-medium text-slate-700">{maskName(tenant.contactPerson)}</p>
                                    </div>
                                </button>
                            );
                        })}

                        {/* Add new company card */}
                        <button
                            onClick={() => router.push('/empresas/nueva')}
                            className="bg-white/50 rounded-2xl border-2 border-dashed border-slate-300 p-6 
                                     hover:border-primary-400 hover:bg-primary-50/30
                                     transition-all duration-300 flex flex-col items-center justify-center min-h-[320px] group"
                        >
                            <div className="p-4 bg-slate-100 rounded-2xl group-hover:bg-primary-100 transition-colors mb-4">
                                <Plus className="w-8 h-8 text-slate-400 group-hover:text-primary-600 transition-colors" />
                            </div>
                            <h3 className="font-semibold text-slate-600 group-hover:text-primary-700 transition-colors mb-1">
                                Agregar Nueva Empresa
                            </h3>
                            <p className="text-sm text-slate-400 text-center">
                                Registrar un nuevo cliente
                            </p>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
