'use client';

import { useState, useEffect } from 'react';
import { BarChart3 as BarChartEmpty } from 'lucide-react';
import { useTenant } from '@/contexts/TenantContext';
import { maskEmail } from '@/lib/crypto';
import { ComplianceCategory } from '@/types';
import Link from 'next/link';
import {
    AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
    TrendingUp,
    TrendingDown,
    Users,
    Calendar,
    GraduationCap,
    CheckCircle2,
    AlertTriangle,
    Clock,
    FileAudio,
    ArrowRight,
    ArrowUpRight,
    Shield,
    BookOpen,
    ClipboardCheck,
    FileText,
    BarChart3,
    ListTodo,
    Building2,
    Zap,
    Target,
    Flame,
    Timer,
} from 'lucide-react';
import { DashboardService, ComplianceService, RiskService, TrainingService, TaskService, MeetingService } from '@/lib/firestore-services';

// ═══════════════════════════════════════════════════════════
// DASHBOARD PREMIUM
// ═══════════════════════════════════════════════════════════

export default function DashboardPage() {
    const { selectedTenant } = useTenant();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!selectedTenant) return;
        let isMounted = true;

        async function fetchData() {
            setLoading(true);
            try {
                const [
                    stats,
                    history,
                    scoreData,
                    risks,
                    trainings,
                    tasks,
                    meetings
                ] = await Promise.all([
                    DashboardService.getStats(selectedTenant!.id),
                    ComplianceService.getHistory(selectedTenant!.id, 6),
                    ComplianceService.calculateScore(selectedTenant!.id),
                    RiskService.listCritical(selectedTenant!.id),
                    TrainingService.list(selectedTenant!.id),
                    TaskService.list(selectedTenant!.id),
                    MeetingService.list(selectedTenant!.id)
                ]);

                if (!isMounted) return;

                const complianceByCategory = [
                    { category: 'Penal', score: scoreData.scores.penal, color: '#ef4444', icon: '⚖️' },
                    { category: 'Laboral', score: scoreData.scores.laboral, color: '#3b82f6', icon: '👥' },
                    { category: 'Ambiental', score: scoreData.scores.ambiental, color: '#22c55e', icon: '🌱' },
                    { category: 'Seguridad', score: scoreData.scores.seguridad, color: '#f97316', icon: '🛡️' },
                ];

                const taskDistribution = [
                    { name: 'Vencidas', value: stats.overdue, color: '#ef4444' },
                    { name: 'En Progreso', value: stats.inProgress, color: '#3b82f6' },
                    { name: 'Completadas', value: stats.completed, color: '#22c55e' },
                    { name: 'Pendientes', value: stats.pending, color: '#f97316' },
                ];

                let activity: any[] = [];
                tasks.forEach(t => activity.push({ id: t.id, type: 'task', title: `Tarea: ${t.description}`, date: t.createdAt, status: t.status }));
                meetings.forEach(m => activity.push({ id: m.id, type: 'meeting', title: `Reunión: ${m.title}`, date: m.createdAt, status: m.status }));
                trainings.forEach(t => activity.push({ id: t.id, type: 'training', title: `Capacitación: ${t.title}`, date: t.createdAt, status: t.status }));
                
                activity.sort((a, b) => b.date.getTime() - a.date.getTime());
                const recentActivity = activity.slice(0, 6);

                setData({
                    stats,
                    complianceHistory: history,
                    complianceByCategory,
                    taskDistribution,
                    recentActivity,
                    risks,
                    trainings: trainings.filter(t => t.status === 'in_progress'),
                    tasks,
                    scoreData,
                });
            } catch (err) {
                console.error("Error fetching dashboard data:", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }
        
        fetchData();

        return () => { isMounted = false; };
    }, [selectedTenant]);

    if (!selectedTenant) return null;
    if (loading || !data) return (
        <div className="flex items-center justify-center min-h-[50vh]">
            <div className="animate-pulse flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
                <p className="mt-4 text-slate-500 font-medium">Cargando métricas de cumplimiento...</p>
            </div>
        </div>
    );

    const { stats } = data;
    // ✅ 3NF: complianceScore derived from compliance_snapshots, not stored on tenant
    const complianceScore = data.complianceHistory.length > 0
        ? data.complianceHistory[data.complianceHistory.length - 1].total
        : 0;
    const complianceColor = complianceScore >= 75 ? 'emerald' : complianceScore >= 50 ? 'amber' : 'red';
    const complianceTrend = data.complianceHistory.length >= 2
        ? data.complianceHistory[data.complianceHistory.length - 1].total - data.complianceHistory[data.complianceHistory.length - 2].total
        : 0;

    // Detect if this is a new company with no data
    const hasData = data.complianceHistory.length > 0 || stats.totalMeetings > 0 || stats.totalTasks > 0;

    // Empty state component
    const EmptyStateCard = ({ title, message }: { title?: string; message: string }) => (
        <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-center px-6">
            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                <BarChartEmpty className="w-7 h-7 text-slate-300" />
            </div>
            {title && <p className="text-sm font-semibold text-slate-500 mb-1">{title}</p>}
            <p className="text-xs text-slate-400 max-w-[220px]">{message}</p>
        </div>
    );

    // Pie chart colors
    const PIE_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f97316'];

    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'meeting': return <Calendar className="w-4 h-4 text-blue-500" />;
            case 'training': return <GraduationCap className="w-4 h-4 text-purple-500" />;
            case 'task': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
            case 'report': return <FileText className="w-4 h-4 text-amber-500" />;
            case 'alert': return <AlertTriangle className="w-4 h-4 text-red-500" />;
            default: return <Zap className="w-4 h-4 text-slate-400" />;
        }
    };

    const getRiskColor = (level: string) => {
        switch (level) {
            case 'critical': return { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' };
            case 'high': return { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' };
            case 'medium': return { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' };
            default: return { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', badge: 'bg-green-100 text-green-700', dot: 'bg-green-500' };
        }
    };

    const formatTimeAgo = (date: Date) => {
        const now = new Date();
        const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
        if (diff === 0) return 'Hoy';
        if (diff === 1) return 'Ayer';
        if (diff < 7) return `Hace ${diff} días`;
        if (diff < 30) return `Hace ${Math.floor(diff / 7)} sem`;
        return `Hace ${Math.floor(diff / 30)} mes`;
    };

    return (
        <div className="space-y-6">
            {/* ═══ ROW 1: Hero Welcome ═══ */}
            <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-primary-900 to-slate-900 rounded-2xl p-6 lg:p-8 shadow-2xl">
                {/* Background decoration */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary-400 rounded-full blur-3xl" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-400 rounded-full blur-3xl" />
                </div>

                <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Building2 className="w-4 h-4 text-primary-300" />
                            <span className="text-sm font-medium text-primary-300">{selectedTenant.industry}</span>
                            <span className="text-primary-600">•</span>
                            <span className="text-sm text-primary-400">{selectedTenant.city}, {selectedTenant.region}</span>
                        </div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">
                            {selectedTenant.name}
                        </h1>
                        <p className="text-primary-300 text-sm">
                            Contacto: {selectedTenant.contactPerson} — {
                                selectedTenant.contactEmail
                                    ? maskEmail(selectedTenant.contactEmail)
                                    : '—'
                            }
                        </p>
                    </div>

                    {/* Compliance Score Ring */}
                    <div className="flex items-center gap-6">
                        <div className="relative">
                            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                                <circle
                                    cx="50" cy="50" r="42" fill="none"
                                    stroke={complianceColor === 'emerald' ? '#10b981' : complianceColor === 'amber' ? '#f59e0b' : '#ef4444'}
                                    strokeWidth="8" strokeLinecap="round"
                                    strokeDasharray={`${complianceScore * 2.64} 264`}
                                    className="transition-all duration-1000"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-bold text-white">{complianceScore}%</span>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm text-primary-300 font-medium">Score de Cumplimiento</p>
                            <div className={`flex items-center gap-1 mt-1 ${complianceTrend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {complianceTrend >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                <span className="text-sm font-semibold">{complianceTrend >= 0 ? '+' : ''}{complianceTrend}% vs mes anterior</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ═══ ROW 2: KPI Cards ═══ */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Meetings */}
                <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        {stats.scheduledMeetings > 0 && (
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">
                                {stats.scheduledMeetings} próxima{stats.scheduledMeetings > 1 ? 's' : ''}
                            </span>
                        )}
                    </div>
                    <p className="text-2xl lg:text-3xl font-bold text-slate-900">{stats.totalMeetings}</p>
                    <p className="text-sm text-slate-500">Reuniones</p>
                    <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(stats.completedMeetings / Math.max(stats.totalMeetings, 1)) * 100}%` }} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{stats.completedMeetings} completadas</p>
                </div>

                {/* Tasks */}
                <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <ListTodo className="w-5 h-5 text-purple-600" />
                        </div>
                        {stats.overdueTasks > 0 && (
                            <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs font-medium rounded-full animate-pulse">
                                {stats.overdueTasks} vencida{stats.overdueTasks > 1 ? 's' : ''}
                            </span>
                        )}
                    </div>
                    <p className="text-2xl lg:text-3xl font-bold text-slate-900">{stats.totalTasks}</p>
                    <p className="text-sm text-slate-500">Compromisos</p>
                    <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(stats.completedTasks / Math.max(stats.totalTasks, 1)) * 100}%` }} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{stats.completedTasks} completados</p>
                </div>

                {/* Trainings */}
                <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <GraduationCap className="w-5 h-5 text-amber-600" />
                        </div>
                    </div>
                    <p className="text-2xl lg:text-3xl font-bold text-slate-900">{stats.activeTrainings}</p>
                    <p className="text-sm text-slate-500">Capacitaciones Activas</p>
                    <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(stats.completedTrainings / Math.max(stats.activeTrainings + stats.completedTrainings, 1)) * 100}%` }} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{stats.completedTrainings} completadas</p>
                </div>

                {/* Risks */}
                <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="flex items-center justify-between mb-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${stats.criticalRisks > 0 ? 'bg-red-100' : 'bg-emerald-100'
                            }`}>
                            {stats.criticalRisks > 0 ? (
                                <AlertTriangle className="w-5 h-5 text-red-600" />
                            ) : (
                                <Shield className="w-5 h-5 text-emerald-600" />
                            )}
                        </div>
                        {stats.criticalRisks > 0 && (
                            <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs font-medium rounded-full">
                                ⚠ Crítico
                            </span>
                        )}
                    </div>
                    <p className="text-2xl lg:text-3xl font-bold text-slate-900">{stats.criticalRisks + stats.highRisks}</p>
                    <p className="text-sm text-slate-500">Alertas Activas</p>
                    <div className="flex items-center gap-2 mt-2">
                        <span className="w-3 h-3 bg-red-500 rounded-full" />
                        <span className="text-xs text-slate-500">{stats.criticalRisks} críticos, {stats.highRisks} altos</span>
                    </div>
                </div>
            </div>

            {/* ═══ ROW 3: Charts ═══ */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Compliance Trend Chart - Large */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Evolución del Cumplimiento</h2>
                            <p className="text-sm text-slate-500">Últimos 6 meses por categoría</p>
                        </div>
                        {hasData && (
                            <div className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium">
                                <TrendingUp className="w-3.5 h-3.5" />
                                +{complianceTrend}%
                            </div>
                        )}
                    </div>
                    <div className="h-64">
                        {data.complianceHistory.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data.complianceHistory} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                                    <defs>
                                        <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="gradPenal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px' }}
                                        formatter={(value: number, name: string) => [`${value}%`, name === 'total' ? 'Total' : name === 'penal' ? 'Penal' : name === 'laboral' ? 'Laboral' : name === 'ambiental' ? 'Ambiental' : 'Seguridad']}
                                    />
                                    <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={3} fill="url(#gradTotal)" />
                                    <Area type="monotone" dataKey="penal" stroke="#ef4444" strokeWidth={1.5} fill="url(#gradPenal)" strokeDasharray="4 4" />
                                    <Area type="monotone" dataKey="laboral" stroke="#8b5cf6" strokeWidth={1.5} fill="none" strokeDasharray="4 4" />
                                    <Area type="monotone" dataKey="ambiental" stroke="#22c55e" strokeWidth={1.5} fill="none" strokeDasharray="4 4" />
                                    <Area type="monotone" dataKey="seguridad" stroke="#f97316" strokeWidth={1.5} fill="none" strokeDasharray="4 4" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyStateCard message="Registra reuniones y actividades para ver la evolución del cumplimiento" />
                        )}
                    </div>
                    {/* Legend */}
                    {data.complianceHistory.length > 0 && <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-blue-500 rounded-full" /><span className="text-xs text-slate-500">Total</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-red-500 rounded-full" /><span className="text-xs text-slate-500">Penal</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-purple-500 rounded-full" /><span className="text-xs text-slate-500">Laboral</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-green-500 rounded-full" /><span className="text-xs text-slate-500">Ambiental</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-orange-500 rounded-full" /><span className="text-xs text-slate-500">Seguridad</span></div>
                    </div>}
                </div>

                {/* Compliance by Category - Donut */}
                <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 mb-1">Por Categoría</h2>
                    <p className="text-sm text-slate-500 mb-4">Score actual por área</p>
                    {data.complianceByCategory.some((c: any) => c.score > 0) ? (
                        <>
                            <div className="h-48">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data.complianceByCategory}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={55}
                                            outerRadius={80}
                                            dataKey="score"
                                            nameKey="category"
                                            paddingAngle={4}
                                            strokeWidth={0}
                                        >
                                            {data.complianceByCategory.map((entry: any, i: number) => (
                                                <Cell key={i} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px' }} formatter={(value: number) => [`${value}%`]} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="space-y-2.5 mt-2">
                                {data.complianceByCategory.map((cat: any) => (
                                    <div key={cat.category} className="flex items-center gap-3">
                                        <span className="text-lg">{cat.icon}</span>
                                        <span className="text-sm text-slate-700 flex-1">{cat.category}</span>
                                        <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${cat.score}%`, backgroundColor: cat.color }} />
                                        </div>
                                        <span className="text-sm font-semibold text-slate-900 w-10 text-right">{cat.score}%</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <EmptyStateCard message="Completa la evaluación de brechas para ver los scores por categoría" />
                    )}
                </div>
            </div>

            {/* ═══ ROW 4: Alerts + Task Distribution ═══ */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Critical Alerts */}
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                                    <Flame className="w-4 h-4 text-red-600" />
                                </div>
                                <h2 className="text-lg font-bold text-slate-900">Alertas Críticas</h2>
                            </div>
                            <span className="text-xs bg-red-50 text-red-700 font-semibold px-2.5 py-1 rounded-full">
                                {data.risks.length} activa{data.risks.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                    </div>
                    <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                        {data.risks.length > 0 ? data.risks.map((risk: any) => {
                            const colors = getRiskColor(risk.level);
                            return (
                                <div key={risk.id} className={`p-4 ${colors.bg} hover:brightness-95 transition-all`}>
                                    <div className="flex items-start gap-3">
                                        <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${colors.dot}`} />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <span className="text-sm font-semibold text-slate-900">{risk.area}</span>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${colors.badge}`}>
                                                    {risk.level === 'critical' ? 'Crítico' : risk.level === 'high' ? 'Alto' : 'Medio'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-600">{risk.description}</p>
                                            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                                                <Timer className="w-3 h-3" />
                                                {risk.daysOpen} días abierto
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        }) : (
                            <div className="p-8 text-center">
                                <Shield className="w-8 h-8 text-emerald-300 mx-auto mb-2" />
                                <p className="text-sm text-slate-400">Sin alertas registradas</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Task Status Distribution */}
                <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 mb-1">Distribución de Tareas</h2>
                    <p className="text-sm text-slate-500 mb-4">Por categoría de compliance</p>
                    <div className="h-52">
                        {data.taskDistribution.some((t: any) => t.value > 0) ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.taskDistribution} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px' }} />
                                    <Bar dataKey="value" name="Tareas" radius={[8, 8, 0, 0]} barSize={40}>
                                        {data.taskDistribution.map((entry: any, i: number) => (
                                            <Cell key={i} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyStateCard message="Las tareas generadas en reuniones aparecerán aquí distribuidas por categoría" />
                        )}
                    </div>

                    {/* Task Status Summary */}
                    <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-slate-100">
                        <div className="text-center">
                            <p className="text-lg font-bold text-slate-900">{stats.pendingTasks}</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Pendientes</p>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-blue-600">{stats.inProgressTasks}</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider">En progreso</p>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-emerald-600">{stats.completedTasks}</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Completas</p>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-red-600">{stats.overdueTasks}</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Vencidas</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ═══ ROW 5: Active Trainings ═══ */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Capacitaciones en Curso</h2>
                        <p className="text-sm text-slate-500">{data.trainings.length} programas activos</p>
                    </div>
                    <Link href="/dashboard/academia" className="text-sm text-primary-600 font-medium hover:underline flex items-center gap-1">
                        Ver todas <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
                {data.trainings.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {data.trainings.slice(0, 6).map((training: any) => {
                            const progress = Math.round((training.completedParticipants / training.totalParticipants) * 100);
                            const categoryColors: Record<string, string> = {
                                [ComplianceCategory.PENAL]: 'border-l-red-500 bg-red-50/30',
                                [ComplianceCategory.LABORAL]: 'border-l-blue-500 bg-blue-50/30',
                                [ComplianceCategory.MEDIOAMBIENTAL]: 'border-l-green-500 bg-green-50/30',
                                [ComplianceCategory.SEGURIDAD]: 'border-l-orange-500 bg-orange-50/30',
                            };
                            return (
                                <div key={training.id} className={`border-l-4 rounded-xl p-4 ${categoryColors[training.category] || 'border-l-slate-300'}`}>
                                    <h4 className="text-sm font-semibold text-slate-900 mb-2 line-clamp-1">{training.title}</h4>
                                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                                        <span>{training.completedParticipants}/{training.totalParticipants} participantes</span>
                                        <span className="font-semibold text-slate-900">{progress}%</span>
                                    </div>
                                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full transition-all duration-700 ${progress >= 80 ? 'bg-emerald-500' : progress >= 50 ? 'bg-blue-500' : 'bg-amber-500'
                                            }`} style={{ width: `${progress}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <GraduationCap className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                        <p className="text-sm text-slate-400">Sin capacitaciones programadas aún</p>
                        <p className="text-xs text-slate-300 mt-1">Accede a la Academia para crear programas de formación</p>
                    </div>
                )}
            </div>

            {/* ═══ ROW 6: Activity + Quick Actions + Modules ═══ */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100">
                        <h2 className="text-lg font-bold text-slate-900">Actividad Reciente</h2>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {data.recentActivity.length > 0 ? data.recentActivity.map((activity: any) => (
                            <div key={activity.id} className="flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors">
                                <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                                    {getActivityIcon(activity.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-900">{activity.action}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">{activity.detail}</p>
                                </div>
                                <span className="text-xs text-slate-400 flex-shrink-0 whitespace-nowrap">
                                    {formatTimeAgo(activity.timestamp)}
                                </span>
                            </div>
                        )) : (
                            <div className="p-8 text-center">
                                <Clock className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                                <p className="text-sm text-slate-400">Sin actividad registrada aún</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">Acciones Rápidas</h2>
                        <div className="space-y-2.5">
                            <Link href="/dashboard/bitacora/new"
                                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-600 to-orange-700 
                                         text-white shadow-lg shadow-orange-500/25 hover:shadow-xl hover:scale-[1.02] transition-all">
                                <FileAudio className="w-5 h-5" />
                                <div>
                                    <p className="font-medium text-sm">Grabar Reunión</p>
                                    <p className="text-[11px] opacity-80">Con transcripción en vivo</p>
                                </div>
                                <ArrowUpRight className="w-4 h-4 ml-auto opacity-60" />
                            </Link>
                            <Link href="/dashboard/onboarding"
                                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 
                                         text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:scale-[1.02] transition-all">
                                <ClipboardCheck className="w-5 h-5" />
                                <div>
                                    <p className="font-medium text-sm">Evaluar Brechas</p>
                                    <p className="text-[11px] opacity-80">Checklist diagnóstico</p>
                                </div>
                                <ArrowUpRight className="w-4 h-4 ml-auto opacity-60" />
                            </Link>
                            <Link href="/dashboard/academia"
                                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 
                                         text-white shadow-lg shadow-purple-500/25 hover:shadow-xl hover:scale-[1.02] transition-all">
                                <GraduationCap className="w-5 h-5" />
                                <div>
                                    <p className="font-medium text-sm">Capacitaciones</p>
                                    <p className="text-[11px] opacity-80">{stats.activeTrainings} programas activos</p>
                                </div>
                                <ArrowUpRight className="w-4 h-4 ml-auto opacity-60" />
                            </Link>
                        </div>
                    </div>

                    {/* Next Meeting Card */}
                    {stats.nextMeeting && (
                        <Link href="/dashboard/bitacora" className="block bg-gradient-to-br from-primary-50 to-blue-50 rounded-2xl border border-primary-200/60 p-5 
                                     hover:shadow-md transition-all group">
                            <div className="flex items-center gap-2 mb-3">
                                <Clock className="w-4 h-4 text-primary-600" />
                                <span className="text-xs font-semibold text-primary-600 uppercase tracking-wider">Próxima Reunión</span>
                            </div>
                            <h3 className="font-bold text-slate-900 mb-1 group-hover:text-primary-700 transition-colors">
                                {stats.nextMeeting.title}
                            </h3>
                            <p className="text-sm text-slate-600">
                                {stats.nextMeeting.date.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {stats.nextMeeting.time} • {stats.nextMeeting.location}
                            </p>
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
