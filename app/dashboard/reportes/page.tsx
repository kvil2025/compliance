'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useTenant } from '@/contexts/TenantContext';
// ✅ FIX: Dynamic import — pdf-generator (36KB) se carga bajo demanda
// No bloquea el Main Thread al cargar la página
import type { PDFReportData } from '@/lib/pdf-generator';
import {
    BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
    FileText,
    Download,
    Calendar,
    TrendingUp,
    Shield,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Filter,
    BarChart3,
    FileBarChart,
    Printer,
    Eye,
    ChevronDown,
    ChevronRight,
    GraduationCap,
    Users,
    ListTodo,
    Flame,
    RefreshCw,
} from 'lucide-react';
import { DashboardService, ComplianceService, RiskService, TrainingService, TaskService, MeetingService } from '@/lib/firestore-services';

// ═══════════════════════════════════════════════════════
// DEMO REPORT HISTORY
// ═══════════════════════════════════════════════════════
interface ReportRecord {
    id: string;
    title: string;
    type: 'monthly' | 'quarterly' | 'annual' | 'custom';
    period: string;
    generatedAt: Date;
    status: 'ready' | 'generating' | 'error';
    pages: number;
    size: string;
}

const DEMO_REPORTS: ReportRecord[] = [
    { id: 'rep-001', title: 'Informe Mensual - Enero 2026', type: 'monthly', period: 'Enero 2026', generatedAt: new Date('2026-02-05T14:30:00'), status: 'ready', pages: 12, size: '2.4 MB' },
    { id: 'rep-002', title: 'Informe Mensual - Diciembre 2025', type: 'monthly', period: 'Diciembre 2025', generatedAt: new Date('2026-01-08T10:15:00'), status: 'ready', pages: 10, size: '1.9 MB' },
    { id: 'rep-003', title: 'Reporte Trimestral Q4 2025', type: 'quarterly', period: 'Oct-Dic 2025', generatedAt: new Date('2026-01-15T09:00:00'), status: 'ready', pages: 28, size: '5.1 MB' },
    { id: 'rep-004', title: 'Informe Mensual - Noviembre 2025', type: 'monthly', period: 'Noviembre 2025', generatedAt: new Date('2025-12-05T11:20:00'), status: 'ready', pages: 11, size: '2.1 MB' },
    { id: 'rep-005', title: 'Informe Anual 2025', type: 'annual', period: 'Año 2025', generatedAt: new Date('2026-01-20T16:00:00'), status: 'ready', pages: 45, size: '8.7 MB' },
];

// ═══════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════

export default function ReportesPage() {
    const { selectedTenant } = useTenant();
    const [activeTab, setActiveTab] = useState<'generate' | 'history'>('generate');
    const [reportType, setReportType] = useState<'monthly' | 'quarterly' | 'annual'>('monthly');
    const [selectedMonth, setSelectedMonth] = useState('2026-02');
    const [generating, setGenerating] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
        compliance: true,
        meetings: true,
        tasks: true,
        trainings: true,
        risks: true,
    });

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
                    ComplianceService.getHistory(selectedTenant!.id, 12),
                    ComplianceService.calculateScore(selectedTenant!.id),
                    RiskService.list(selectedTenant!.id),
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

                setData({
                    stats,
                    complianceByCategory,
                    complianceHistory: history,
                    taskDistribution,
                    risks: risks.filter(r => r.status === 'open'),
                    trainings,
                    tasks,
                    meetings,
                });
            } catch (err) {
                console.error("Error fetching report data:", err);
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
                <p className="mt-4 text-slate-500 font-medium">Cargando datos para el reporte...</p>
            </div>
        </div>
    );

    const { stats, complianceHistory } = data;
    // ✅ 3NF: complianceScore derived, not stored on tenant
    const complianceScore = complianceHistory.length > 0
        ? complianceHistory[complianceHistory.length - 1].total
        : 0;

    const toggleSection = (key: string) => {
        setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const buildPDFData = useCallback((): PDFReportData => {
        const [year, month] = selectedMonth.split('-');
        const monthNames = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const periodStr = reportType === 'annual'
            ? `Año ${year}`
            : reportType === 'quarterly'
                ? `Q${Math.ceil(Number(month) / 3)} ${year}`
                : `${monthNames[Number(month)]} ${year}`;

        return {
            companyName: selectedTenant!.name,
            companyRut: (selectedTenant as any)?.rut || '76.xxx.xxx-x',
            reportType,
            period: periodStr,
            complianceScore,
            sections: expandedSections as PDFReportData['sections'],
            data: {
                stats,
                complianceByCategory: data!.complianceByCategory,
                complianceHistory: data!.complianceHistory,
                tasks: data!.tasks.map((t: any) => ({
                    description: t.description,
                    responsible: t.responsible,
                    dueDate: t.dueDate,
                    status: t.status,
                    priority: t.priority,
                    category: t.category,
                })),
                trainings: data!.trainings.map((t: any) => ({
                    title: t.title,
                    category: t.category as string,
                    totalParticipants: t.totalParticipants,
                    completedParticipants: t.completedParticipants,
                    dueDate: t.dueDate,
                    status: t.status,
                })),
                risks: data!.risks.map((r: any) => ({
                    area: r.area,
                    description: r.description,
                    level: r.level,
                    category: r.category as string,
                    daysOpen: r.daysOpen,
                })),
                meetings: data!.meetings.map((m: any) => ({
                    title: m.title,
                    date: m.date,
                    attendeesCount: m.attendeesCount,
                    topicsCount: m.topicsCount,
                    agreementsCount: m.agreementsCount,
                    status: m.status,
                })),
            },
        };
    }, [selectedTenant, selectedMonth, reportType, complianceScore, expandedSections, stats, data]);

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            // ✅ FIX: Dynamic import — no bloquea Main Thread
            const { generateAndDownloadReport } = await import('@/lib/pdf-generator');
            const pdfData = buildPDFData();
            generateAndDownloadReport(pdfData);
        } catch (err) {
            console.error('Error generating PDF:', err);
        }
        setGenerating(false);
        setPreviewOpen(true);
    };

    const handleDownloadPDF = async () => {
        try {
            const { generateAndDownloadReport } = await import('@/lib/pdf-generator');
            const pdfData = buildPDFData();
            generateAndDownloadReport(pdfData);
        } catch (err) {
            console.error('Error downloading PDF:', err);
        }
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('es-CL', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const typeLabels: Record<string, string> = {
        monthly: 'Mensual',
        quarterly: 'Trimestral',
        annual: 'Anual',
        custom: 'Personalizado',
    };

    const typeColors: Record<string, string> = {
        monthly: 'bg-blue-100 text-blue-700',
        quarterly: 'bg-purple-100 text-purple-700',
        annual: 'bg-emerald-100 text-emerald-700',
        custom: 'bg-amber-100 text-amber-700',
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Reportes de Cumplimiento</h1>
                    <p className="text-slate-500 mt-1">
                        Genera informes detallados para {selectedTenant.name}
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
                <button
                    onClick={() => setActiveTab('generate')}
                    className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'generate'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <FileBarChart className="w-4 h-4" />
                        Generar Reporte
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'history'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Historial ({DEMO_REPORTS.length})
                    </div>
                </button>
            </div>

            {/* ═══ TAB: Generate Report ═══ */}
            {activeTab === 'generate' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Config Panel */}
                    <div className="space-y-5">
                        {/* Report Type */}
                        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Tipo de Reporte</h3>
                            <div className="space-y-2">
                                {[
                                    { value: 'monthly', label: 'Mensual', desc: 'Resumen del mes', icon: Calendar },
                                    { value: 'quarterly', label: 'Trimestral', desc: 'Análisis 3 meses', icon: BarChart3 },
                                    { value: 'annual', label: 'Anual', desc: 'Informe completo', icon: FileText },
                                ].map((opt: any) => {
                                    const Icon = opt.icon;
                                    return (
                                        <button
                                            key={opt.value}
                                            onClick={() => setReportType(opt.value as typeof reportType)}
                                            className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${reportType === opt.value
                                                ? 'border-primary-500 bg-primary-50/50'
                                                : 'border-slate-200 hover:border-slate-300'
                                                }`}
                                        >
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${reportType === opt.value ? 'bg-primary-100' : 'bg-slate-100'
                                                }`}>
                                                <Icon className={`w-5 h-5 ${reportType === opt.value ? 'text-primary-600' : 'text-slate-400'
                                                    }`} />
                                            </div>
                                            <div className="text-left">
                                                <p className="text-sm font-semibold text-slate-900">{opt.label}</p>
                                                <p className="text-xs text-slate-500">{opt.desc}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Period Selection */}
                        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Período</h3>
                            <input
                                type="month"
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm
                                         focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                            />
                        </div>

                        {/* Sections to Include */}
                        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Secciones</h3>
                            <div className="space-y-2">
                                {[
                                    { key: 'compliance', label: 'Score de Cumplimiento', icon: Shield },
                                    { key: 'meetings', label: 'Reuniones y Bitácora', icon: Calendar },
                                    { key: 'tasks', label: 'Compromisos y Tareas', icon: ListTodo },
                                    { key: 'trainings', label: 'Capacitaciones', icon: GraduationCap },
                                    { key: 'risks', label: 'Alertas y Riesgos', icon: AlertTriangle },
                                ].map((section: any) => {
                                    const Icon = section.icon;
                                    return (
                                        <label
                                            key={section.key}
                                            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 cursor-pointer"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={expandedSections[section.key]}
                                                onChange={() => toggleSection(section.key)}
                                                className="w-4 h-4 rounded border-slate-300 text-primary-600 
                                                         focus:ring-primary-500"
                                            />
                                            <Icon className="w-4 h-4 text-slate-400" />
                                            <span className="text-sm text-slate-700">{section.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Generate Button */}
                        <button
                            onClick={handleGenerate}
                            disabled={generating}
                            className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-semibold text-white
                                     bg-gradient-to-r from-primary-600 to-primary-700 shadow-lg shadow-primary-500/25
                                     hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {generating ? (
                                <>
                                    <RefreshCw className="w-5 h-5 animate-spin" />
                                    Generando reporte...
                                </>
                            ) : (
                                <>
                                    <FileBarChart className="w-5 h-5" />
                                    Generar Reporte PDF
                                </>
                            )}
                        </button>
                    </div>

                    {/* Right: Preview Panel */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Vista Previa del Reporte</h3>
                                    <p className="text-sm text-slate-500">
                                        {typeLabels[reportType]} — {selectedTenant.name}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button className="p-2 rounded-lg hover:bg-slate-100 transition-colors" title="Imprimir">
                                        <Printer className="w-4 h-4 text-slate-500" />
                                    </button>
                                    <button
                                        onClick={handleDownloadPDF}
                                        className="flex items-center gap-1.5 px-3 py-2 bg-primary-600 text-white rounded-lg 
                                                     text-sm font-medium hover:bg-primary-700 transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        Descargar PDF
                                    </button>
                                </div>
                            </div>

                            {/* Report Preview Content */}
                            <div className="p-6 lg:p-8 space-y-8 max-h-[75vh] overflow-y-auto">
                                {/* Cover */}
                                <div className="bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 rounded-2xl p-8 text-white text-center">
                                    <div className="flex items-center justify-center gap-2 mb-4 text-primary-300 text-sm">
                                        <Shield className="w-5 h-5" />
                                        <span className="font-medium uppercase tracking-wider">Compliance Pro — Ávila Elgueta</span>
                                    </div>
                                    <h2 className="text-2xl lg:text-3xl font-bold mb-2">
                                        Informe de Cumplimiento {typeLabels[reportType]}
                                    </h2>
                                    <p className="text-primary-200 text-lg">{selectedTenant.name}</p>
                                    <p className="text-primary-300 mt-2 text-sm">Febrero 2026</p>
                                </div>

                                {/* Executive Summary */}
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5 text-primary-600" />
                                        Resumen Ejecutivo
                                    </h3>
                                    <div className="bg-slate-50 rounded-xl p-5">
                                        <p className="text-sm text-slate-700 leading-relaxed">
                                            Durante el período reportado, <strong>{selectedTenant.name}</strong> alcanzó un
                                            score de cumplimiento general del <strong>{complianceScore}%</strong>, lo que
                                            representa un incremento de <strong>+5 puntos porcentuales</strong> respecto al
                                            período anterior. Se registraron <strong>{stats.totalMeetings} reuniones</strong> de
                                            comité, de las cuales <strong>{stats.completedMeetings} fueron completadas</strong>.
                                            Existen <strong>{stats.overdueTasks} tarea{stats.overdueTasks !== 1 ? 's' : ''} vencida{stats.overdueTasks !== 1 ? 's' : ''}</strong> que
                                            requieren atención inmediata y <strong>{stats.criticalRisks} alerta{stats.criticalRisks !== 1 ? 's' : ''} crítica{stats.criticalRisks !== 1 ? 's' : ''}</strong> activa{stats.criticalRisks !== 1 ? 's' : ''}.
                                        </p>
                                    </div>
                                </div>

                                {/* Compliance Score by Category */}
                                {expandedSections.compliance && (
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                            <Shield className="w-5 h-5 text-primary-600" />
                                            Score de Cumplimiento por Categoría
                                        </h3>
                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                                            {data.complianceByCategory.map((cat: any) => (
                                                <div key={cat.category} className="bg-slate-50 rounded-xl p-4 text-center">
                                                    <span className="text-2xl">{cat.icon}</span>
                                                    <p className="text-2xl font-bold text-slate-900 mt-1">{cat.score}%</p>
                                                    <p className="text-xs text-slate-500">{cat.category}</p>
                                                    <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                                        <div className="h-full rounded-full" style={{ width: `${cat.score}%`, backgroundColor: cat.color }} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="h-48">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={data.complianceByCategory} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                                    <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} />
                                                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} />
                                                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }} />
                                                    <Bar dataKey="score" name="Score %" radius={[8, 8, 0, 0]} barSize={50}>
                                                        {data.complianceByCategory.map((entry: any, i: number) => (
                                                            <Cell key={i} fill={entry.color} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}

                                {/* Meetings Summary */}
                                {expandedSections.meetings && (
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                            <Calendar className="w-5 h-5 text-blue-600" />
                                            Reuniones del Período
                                        </h3>
                                        <div className="grid grid-cols-3 gap-3 mb-4">
                                            <div className="bg-blue-50 rounded-xl p-4 text-center">
                                                <p className="text-2xl font-bold text-blue-700">{stats.totalMeetings}</p>
                                                <p className="text-xs text-blue-600">Total</p>
                                            </div>
                                            <div className="bg-emerald-50 rounded-xl p-4 text-center">
                                                <p className="text-2xl font-bold text-emerald-700">{stats.completedMeetings}</p>
                                                <p className="text-xs text-emerald-600">Completadas</p>
                                            </div>
                                            <div className="bg-amber-50 rounded-xl p-4 text-center">
                                                <p className="text-2xl font-bold text-amber-700">{stats.scheduledMeetings}</p>
                                                <p className="text-xs text-amber-600">Programadas</p>
                                            </div>
                                        </div>
                                        <p className="text-sm text-slate-600">
                                            Se realizaron {stats.completedMeetings} reuniones de comité de cumplimiento durante
                                            el período, cubriendo temas de seguridad, medio ambiente, compliance penal y laboral.
                                            {stats.scheduledMeetings > 0 && ` ${stats.scheduledMeetings} reunión(es) adicional(es) se encuentran programadas.`}
                                        </p>
                                    </div>
                                )}

                                {/* Tasks */}
                                {expandedSections.tasks && (
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                            <ListTodo className="w-5 h-5 text-purple-600" />
                                            Estado de Compromisos
                                        </h3>
                                        <div className="grid grid-cols-4 gap-3 mb-4">
                                            <div className="bg-slate-50 rounded-xl p-3 text-center">
                                                <p className="text-xl font-bold text-slate-700">{stats.totalTasks}</p>
                                                <p className="text-[10px] text-slate-500 uppercase">Total</p>
                                            </div>
                                            <div className="bg-blue-50 rounded-xl p-3 text-center">
                                                <p className="text-xl font-bold text-blue-700">{stats.inProgressTasks}</p>
                                                <p className="text-[10px] text-blue-600 uppercase">En Progreso</p>
                                            </div>
                                            <div className="bg-emerald-50 rounded-xl p-3 text-center">
                                                <p className="text-xl font-bold text-emerald-700">{stats.completedTasks}</p>
                                                <p className="text-[10px] text-emerald-600 uppercase">Completas</p>
                                            </div>
                                            <div className="bg-red-50 rounded-xl p-3 text-center">
                                                <p className="text-xl font-bold text-red-700">{stats.overdueTasks}</p>
                                                <p className="text-[10px] text-red-600 uppercase">Vencidas</p>
                                            </div>
                                        </div>
                                        <div className="h-40">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie data={data.taskDistribution} cx="50%" cy="50%" outerRadius={65} dataKey="value" nameKey="name" label>
                                                        {data.taskDistribution.map((entry: any, i: number) => (
                                                            <Cell key={i} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}

                                {/* Trainings */}
                                {expandedSections.trainings && (
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                            <GraduationCap className="w-5 h-5 text-amber-600" />
                                            Capacitaciones
                                        </h3>
                                        <div className="space-y-3">
                                            {data.trainings.map((t: any) => {
                                                const progress = Math.round((t.completedParticipants / t.totalParticipants) * 100);
                                                return (
                                                    <div key={t.id} className="bg-slate-50 rounded-xl p-4">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <p className="text-sm font-semibold text-slate-900">{t.title}</p>
                                                            <span className="text-sm font-bold text-slate-900">{progress}%</span>
                                                        </div>
                                                        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                                                            <span>{t.completedParticipants}/{t.totalParticipants} participantes</span>
                                                            <span>Vence: {t.dueDate.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })}</span>
                                                        </div>
                                                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                                            <div className={`h-full rounded-full ${progress >= 80 ? 'bg-emerald-500' : progress >= 50 ? 'bg-blue-500' : 'bg-amber-500'
                                                                }`} style={{ width: `${progress}%` }} />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Risks */}
                                {expandedSections.risks && (
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                            <Flame className="w-5 h-5 text-red-600" />
                                            Alertas y Riesgos Activos
                                        </h3>
                                        <div className="space-y-2">
                                            {data.risks.map((risk: any) => {
                                                const levelColors: Record<string, string> = {
                                                    critical: 'bg-red-50 border-l-red-500',
                                                    high: 'bg-orange-50 border-l-orange-500',
                                                    medium: 'bg-amber-50 border-l-amber-500',
                                                    low: 'bg-green-50 border-l-green-500',
                                                };
                                                const levelLabels: Record<string, string> = {
                                                    critical: 'CRÍTICO',
                                                    high: 'ALTO',
                                                    medium: 'MEDIO',
                                                    low: 'BAJO',
                                                };
                                                return (
                                                    <div key={risk.id} className={`border-l-4 rounded-r-xl p-4 ${levelColors[risk.level]}`}>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-sm font-bold text-slate-900">{risk.area}</span>
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/60">
                                                                {levelLabels[risk.level]}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-slate-600">{risk.description}</p>
                                                        <p className="text-[10px] text-slate-400 mt-1">{risk.daysOpen} días abierto</p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Footer */}
                                <div className="border-t border-slate-200 pt-4 text-center">
                                    <p className="text-xs text-slate-400">
                                        Reporte generado por Compliance Pro — Ávila Elgueta Consultores
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        {new Date().toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })} • Documento confidencial
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══ TAB: History ═══ */}
            {activeTab === 'history' && (
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900">Reportes Generados</h3>
                        <p className="text-sm text-slate-500">Historial de informes de {selectedTenant.name}</p>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {DEMO_REPORTS.map((report: any) => (
                            <div key={report.id} className="flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors">
                                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <FileText className="w-6 h-6 text-slate-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 truncate">{report.title}</p>
                                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                                        <span>{formatDate(report.generatedAt)}</span>
                                        <span>•</span>
                                        <span>{report.pages} páginas</span>
                                        <span>•</span>
                                        <span>{report.size}</span>
                                    </div>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${typeColors[report.type]}`}>
                                    {typeLabels[report.type]}
                                </span>
                                <div className="flex items-center gap-1">
                                    <button className="p-2 rounded-lg hover:bg-slate-100 transition-colors" title="Ver">
                                        <Eye className="w-4 h-4 text-slate-400" />
                                    </button>
                                    <button
                                        onClick={handleDownloadPDF}
                                        className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                                        title="Descargar PDF"
                                    >
                                        <Download className="w-4 h-4 text-slate-400" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
