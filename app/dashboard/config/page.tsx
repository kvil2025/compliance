'use client';

import { useState } from 'react';
import { useTenant } from '@/contexts/TenantContext';
import { maskRut, maskEmail, maskPhone, maskName } from '@/lib/crypto';
import {
    Building2,
    User,
    Bell,
    Shield,
    Palette,
    Link2,
    Save,
    CheckCircle2,
    Mail,
    Phone,
    MapPin,
    Globe,
    Users,
    Crown,
    Key,
    Smartphone,
    Monitor,
    Volume2,
    VolumeX,
    Eye,
    EyeOff,
    ChevronRight,
    ExternalLink,
    Camera,
    Pencil,
    FileText,
} from 'lucide-react';

// ═══════════════════════════════════════════════════════
// CONFIG PAGE
// ═══════════════════════════════════════════════════════

type ConfigTab = 'empresa' | 'usuarios' | 'notificaciones' | 'integraciones' | 'seguridad';

interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'editor' | 'viewer';
    avatar?: string;
    lastActive: string;
    status: 'active' | 'invited';
}

const DEMO_TEAM: TeamMember[] = [
    { id: '1', name: 'Carlos Á.', email: 'ca***@avilaelgueta.cl', role: 'admin', lastActive: 'Ahora', status: 'active' },
    { id: '2', name: 'Romina U.', email: 'ro***@mineralosandes.cl', role: 'editor', lastActive: 'Hace 2h', status: 'active' },
    { id: '3', name: 'Andrea M.', email: 'am***@avilaelgueta.cl', role: 'editor', lastActive: 'Hace 1 día', status: 'active' },
    { id: '4', name: 'Patricia L.', email: 'pl***@avilaelgueta.cl', role: 'viewer', lastActive: 'Hace 3 días', status: 'active' },
    { id: '5', name: 'Roberto S.', email: 'rs***@mineralosandes.cl', role: 'viewer', lastActive: '—', status: 'invited' },
];

export default function ConfigPage() {
    const { selectedTenant, updateTenant } = useTenant();
    const [activeTab, setActiveTab] = useState<ConfigTab>('empresa');
    const [saved, setSaved] = useState(false);
    const [editingField, setEditingField] = useState<string | null>(null);

    // Notification prefs
    const [notifications, setNotifications] = useState({
        emailMeetings: true,
        emailTasks: true,
        emailReports: true,
        emailAlerts: true,
        pushMeetings: false,
        pushTasks: true,
        pushAlerts: true,
        digestWeekly: true,
        digestMonthly: false,
    });

    if (!selectedTenant) return null;

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    const tabs: { key: ConfigTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
        { key: 'empresa', label: 'Empresa', icon: Building2 },
        { key: 'usuarios', label: 'Usuarios', icon: Users },
        { key: 'notificaciones', label: 'Notificaciones', icon: Bell },
        { key: 'integraciones', label: 'Integraciones', icon: Link2 },
        { key: 'seguridad', label: 'Seguridad', icon: Shield },
    ];

    const roleLabels: Record<string, string> = {
        admin: 'Administrador',
        editor: 'Editor',
        viewer: 'Visor',
    };
    const roleColors: Record<string, string> = {
        admin: 'bg-purple-100 text-purple-700',
        editor: 'bg-blue-100 text-blue-700',
        viewer: 'bg-slate-100 text-slate-600',
    };

    const integrations = [
        { name: 'Google Drive', description: 'Almacenamiento de documentos y evidencias', connected: !!selectedTenant.driveRootFolderId, icon: '📁' },
        { name: 'YouTube', description: 'Videos de capacitación (Canal empresa)', connected: false, icon: '🎬' },
        { name: 'Google Calendar', description: 'Sincronizar reuniones de comité', connected: false, icon: '📅' },
        { name: 'Slack', description: 'Notificaciones y alertas en tiempo real', connected: false, icon: '💬' },
        { name: 'Microsoft Teams', description: 'Integración con Teams', connected: false, icon: '🟦' },
        { name: 'Zapier', description: 'Automatizaciones y workflows', connected: false, icon: '⚡' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Configuración</h1>
                    <p className="text-slate-500 mt-1">{selectedTenant.name}</p>
                </div>
                <button
                    onClick={handleSave}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all ${saved
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/20'
                        }`}
                >
                    {saved ? (
                        <>
                            <CheckCircle2 className="w-4 h-4" />
                            Guardado ✓
                        </>
                    ) : (
                        <>
                            <Save className="w-4 h-4" />
                            Guardar Cambios
                        </>
                    )}
                </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar Tabs */}
                <div className="lg:w-56 flex-shrink-0">
                    <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                        <nav className="p-2 space-y-1">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.key
                                            ? 'bg-primary-50 text-primary-700'
                                            : 'text-slate-600 hover:bg-slate-50'
                                            }`}
                                    >
                                        <Icon className={`w-4 h-4 ${activeTab === tab.key ? 'text-primary-600' : 'text-slate-400'}`} />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                    {/* ═══ TAB: Empresa ═══ */}
                    {activeTab === 'empresa' && (
                        <div className="space-y-5">
                            {/* Logo & Name */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                                <h3 className="text-lg font-bold text-slate-900 mb-5">Información de la Empresa</h3>
                                <div className="flex items-start gap-6 mb-6">
                                    <div className="relative group">
                                        <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl flex items-center justify-center text-2xl font-bold text-primary-700">
                                            {selectedTenant.name.charAt(0)}
                                        </div>
                                        <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm
                                                        opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Camera className="w-3.5 h-3.5 text-slate-500" />
                                        </button>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xl font-bold text-slate-900">{selectedTenant.name}</p>
                                        <p className="text-sm text-slate-500 mt-0.5">{maskRut(selectedTenant.rut)}</p>
                                        <p className="text-xs text-slate-400 mt-1">{selectedTenant.industry} • Plan {selectedTenant.subscription}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        { label: 'Nombre', value: selectedTenant.name, icon: Building2 },
                                        { label: 'RUT', value: maskRut(selectedTenant.rut), icon: Shield },
                                        { label: 'Industria', value: selectedTenant.industry, icon: Globe },
                                        { label: 'Dirección', value: selectedTenant.address, icon: MapPin },
                                        { label: 'Ciudad', value: `${selectedTenant.city}, ${selectedTenant.region}`, icon: MapPin },
                                        { label: 'Rep. Legal', value: maskName(selectedTenant.legalRepName), icon: Crown },
                                    ].map((field) => {
                                        const Icon = field.icon;
                                        return (
                                            <div key={field.label}>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                                                    <Icon className="w-3 h-3" />
                                                    {field.label}
                                                </label>
                                                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200">
                                                    <span className="text-sm text-slate-900 flex-1">{field.value}</span>
                                                    <button className="p-1 hover:bg-slate-200 rounded transition-colors">
                                                        <Pencil className="w-3 h-3 text-slate-400" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Contact */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                                <h3 className="text-lg font-bold text-slate-900 mb-5">Contacto Principal</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                                            <User className="w-3 h-3" /> Nombre
                                        </label>
                                        <input type="text" defaultValue={selectedTenant.contactPerson}
                                            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                                            <Mail className="w-3 h-3" /> Email
                                        </label>
                                        <input type="email" defaultValue={maskEmail(selectedTenant.contactEmail)}
                                            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                                            <Phone className="w-3 h-3" /> Teléfono
                                        </label>
                                        <input type="tel" defaultValue={maskPhone(selectedTenant.contactPhone)}
                                            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ TAB: Usuarios ═══ */}
                    {activeTab === 'usuarios' && (
                        <div className="space-y-5">
                            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">Equipo</h3>
                                        <p className="text-sm text-slate-500">{DEMO_TEAM.length} miembros</p>
                                    </div>
                                    <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium
                                                     hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/20">
                                        <Users className="w-4 h-4" />
                                        Invitar Usuario
                                    </button>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {DEMO_TEAM.map((member) => (
                                        <div key={member.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors">
                                            <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center text-sm font-bold text-primary-700">
                                                {member.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-semibold text-slate-900">{member.name}</p>
                                                    {member.status === 'invited' && (
                                                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full uppercase">
                                                            Pendiente
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-500">{member.email}</p>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${roleColors[member.role]}`}>
                                                {roleLabels[member.role]}
                                            </span>
                                            <span className="text-xs text-slate-400 w-24 text-right">{member.lastActive}</span>
                                            <button className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                                                <ChevronRight className="w-4 h-4 text-slate-400" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ TAB: Notificaciones ═══ */}
                    {activeTab === 'notificaciones' && (
                        <div className="space-y-5">
                            {/* Email */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-5">
                                    <Mail className="w-5 h-5 text-slate-600" />
                                    <h3 className="text-lg font-bold text-slate-900">Email</h3>
                                </div>
                                <div className="space-y-3">
                                    {[
                                        { key: 'emailMeetings', label: 'Reuniones programadas y recordatorios', desc: 'Recibe avisos de próximas reuniones' },
                                        { key: 'emailTasks', label: 'Tareas asignadas y vencimientos', desc: 'Notificaciones de compromisos pendientes' },
                                        { key: 'emailReports', label: 'Reportes generados', desc: 'Aviso cuando se genera un reporte' },
                                        { key: 'emailAlerts', label: 'Alertas de cumplimiento', desc: 'Alertas críticas y de alto riesgo' },
                                    ].map((pref) => (
                                        <label key={pref.key} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer">
                                            <div>
                                                <p className="text-sm font-medium text-slate-900">{pref.label}</p>
                                                <p className="text-xs text-slate-500">{pref.desc}</p>
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications[pref.key as keyof typeof notifications]}
                                                    onChange={() => setNotifications(prev => ({ ...prev, [pref.key]: !prev[pref.key as keyof typeof notifications] }))}
                                                    className="sr-only"
                                                />
                                                <div className={`w-11 h-6 rounded-full transition-colors ${notifications[pref.key as keyof typeof notifications] ? 'bg-primary-600' : 'bg-slate-300'
                                                    }`}>
                                                    <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform mt-0.5 ${notifications[pref.key as keyof typeof notifications] ? 'translate-x-5.5 ml-[22px]' : 'translate-x-0.5 ml-[2px]'
                                                        }`} />
                                                </div>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Push */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-5">
                                    <Smartphone className="w-5 h-5 text-slate-600" />
                                    <h3 className="text-lg font-bold text-slate-900">Push / Navegador</h3>
                                </div>
                                <div className="space-y-3">
                                    {[
                                        { key: 'pushMeetings', label: 'Recordatorio de reuniones', desc: '30 min antes de cada reunión' },
                                        { key: 'pushTasks', label: 'Tareas por vencer', desc: 'Aviso 1 día antes del vencimiento' },
                                        { key: 'pushAlerts', label: 'Alertas críticas', desc: 'Notificación inmediata' },
                                    ].map((pref) => (
                                        <label key={pref.key} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer">
                                            <div>
                                                <p className="text-sm font-medium text-slate-900">{pref.label}</p>
                                                <p className="text-xs text-slate-500">{pref.desc}</p>
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications[pref.key as keyof typeof notifications]}
                                                    onChange={() => setNotifications(prev => ({ ...prev, [pref.key]: !prev[pref.key as keyof typeof notifications] }))}
                                                    className="sr-only"
                                                />
                                                <div className={`w-11 h-6 rounded-full transition-colors ${notifications[pref.key as keyof typeof notifications] ? 'bg-primary-600' : 'bg-slate-300'
                                                    }`}>
                                                    <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform mt-0.5 ${notifications[pref.key as keyof typeof notifications] ? 'translate-x-5.5 ml-[22px]' : 'translate-x-0.5 ml-[2px]'
                                                        }`} />
                                                </div>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Digest */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-5">
                                    <FileText className="w-5 h-5 text-slate-600" />
                                    <h3 className="text-lg font-bold text-slate-900">Resumen Periódico</h3>
                                </div>
                                <div className="space-y-3">
                                    <label className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer">
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">Resumen semanal</p>
                                            <p className="text-xs text-slate-500">Resumen de actividad cada lunes</p>
                                        </div>
                                        <div className="relative">
                                            <input type="checkbox" checked={notifications.digestWeekly}
                                                onChange={() => setNotifications(prev => ({ ...prev, digestWeekly: !prev.digestWeekly }))}
                                                className="sr-only" />
                                            <div className={`w-11 h-6 rounded-full transition-colors ${notifications.digestWeekly ? 'bg-primary-600' : 'bg-slate-300'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform mt-0.5 ${notifications.digestWeekly ? 'ml-[22px]' : 'ml-[2px]'}`} />
                                            </div>
                                        </div>
                                    </label>
                                    <label className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer">
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">Resumen mensual</p>
                                            <p className="text-xs text-slate-500">Informe ejecutivo el día 1 de cada mes</p>
                                        </div>
                                        <div className="relative">
                                            <input type="checkbox" checked={notifications.digestMonthly}
                                                onChange={() => setNotifications(prev => ({ ...prev, digestMonthly: !prev.digestMonthly }))}
                                                className="sr-only" />
                                            <div className={`w-11 h-6 rounded-full transition-colors ${notifications.digestMonthly ? 'bg-primary-600' : 'bg-slate-300'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform mt-0.5 ${notifications.digestMonthly ? 'ml-[22px]' : 'ml-[2px]'}`} />
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ TAB: Integraciones ═══ */}
                    {activeTab === 'integraciones' && (
                        <div className="space-y-5">
                            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                                <div className="p-5 border-b border-slate-100">
                                    <h3 className="text-lg font-bold text-slate-900">Integraciones Disponibles</h3>
                                    <p className="text-sm text-slate-500">Conecta servicios externos para potenciar tu plataforma</p>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {integrations.map((integration) => (
                                        <div key={integration.name} className="flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors">
                                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-2xl">
                                                {integration.icon}
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-semibold text-slate-900">{integration.name}</p>
                                                <p className="text-xs text-slate-500">{integration.description}</p>
                                            </div>
                                            {integration.connected ? (
                                                <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    Conectado
                                                </span>
                                            ) : (
                                                <button className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium
                                                                 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all">
                                                    <Link2 className="w-3.5 h-3.5" />
                                                    Conectar
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ TAB: Seguridad ═══ */}
                    {activeTab === 'seguridad' && (
                        <div className="space-y-5">
                            {/* Auth */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                                <h3 className="text-lg font-bold text-slate-900 mb-5">Autenticación</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                                        <div className="flex items-center gap-3">
                                            <Key className="w-5 h-5 text-slate-500" />
                                            <div>
                                                <p className="text-sm font-medium text-slate-900">Autenticación de dos factores (2FA)</p>
                                                <p className="text-xs text-slate-500">Agrega una capa extra de seguridad</p>
                                            </div>
                                        </div>
                                        <button className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
                                            Activar
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                                        <div className="flex items-center gap-3">
                                            <Shield className="w-5 h-5 text-slate-500" />
                                            <div>
                                                <p className="text-sm font-medium text-slate-900">Inicio de sesión con Google</p>
                                                <p className="text-xs text-slate-500">Single Sign-On (SSO) con Google Workspace</p>
                                            </div>
                                        </div>
                                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            Activo
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Sessions */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                                <h3 className="text-lg font-bold text-slate-900 mb-5">Sesiones Activas</h3>
                                <div className="space-y-3">
                                    {[
                                        { device: 'MacBook Pro', browser: 'Chrome 121', location: 'Santiago, Chile', current: true, icon: Monitor },
                                        { device: 'iPhone 15', browser: 'Safari', location: 'Santiago, Chile', current: false, icon: Smartphone },
                                    ].map((session, i) => {
                                        const Icon = session.icon;
                                        return (
                                            <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                                                <Icon className="w-5 h-5 text-slate-500" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-slate-900">
                                                        {session.device}
                                                        {session.current && <span className="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">ACTUAL</span>}
                                                    </p>
                                                    <p className="text-xs text-slate-500">{session.browser} • {session.location}</p>
                                                </div>
                                                {!session.current && (
                                                    <button className="text-xs text-red-600 font-medium hover:text-red-700">
                                                        Cerrar sesión
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Danger Zone */}
                            <div className="bg-white rounded-2xl border border-red-200 p-6 shadow-sm">
                                <h3 className="text-lg font-bold text-red-700 mb-2">Zona de Peligro</h3>
                                <p className="text-sm text-slate-500 mb-4">Estas acciones son irreversibles. Proceda con precaución.</p>
                                <div className="flex gap-3">
                                    <button className="px-4 py-2 border border-red-300 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
                                        Desactivar cuenta
                                    </button>
                                    <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
                                        Eliminar empresa
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
