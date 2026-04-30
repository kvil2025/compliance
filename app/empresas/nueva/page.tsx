'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import type { TenantFormData } from '@/types';
import { TenantStatus, SubscriptionPlan } from '@/types';
import {
    Building2,
    ArrowLeft,
    Save,
    User,
    Phone,
    Mail,
    MapPin,
    FileText,
    Shield,
    Briefcase,
} from 'lucide-react';

const industries = [
    'Minería',
    'Construcción',
    'Transporte',
    'Agroindustria',
    'Manufactura',
    'Retail',
    'Servicios',
    'Tecnología',
    'Salud',
    'Educación',
    'Energía',
    'Otro',
];

const regions = [
    'Arica y Parinacota',
    'Tarapacá',
    'Antofagasta',
    'Atacama',
    'Coquimbo',
    'Valparaíso',
    'Metropolitana',
    "O'Higgins",
    'Maule',
    'Ñuble',
    'Biobío',
    'Araucanía',
    'Los Ríos',
    'Los Lagos',
    'Aysén',
    'Magallanes',
];

export default function NuevaEmpresaPage() {
    const router = useRouter();
    const { createTenant } = useTenant();
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState<TenantFormData>({
        name: '',
        rut: '',
        industry: '',
        address: '',
        city: '',
        region: '',
        contactPerson: '',
        contactEmail: '',
        contactPhone: '',
        legalRepName: '',
        legalRepRut: '',
        status: TenantStatus.ACTIVE,
        subscription: SubscriptionPlan.PROFESSIONAL,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const newTenant = await createTenant(formData, 'current-user');
            router.push('/empresas');
        } catch (error) {
            console.error('Error creating tenant:', error);
        } finally {
            setSaving(false);
        }
    };

    const inputClasses = "w-full px-4 py-3 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 text-slate-900 placeholder:text-slate-400";
    const labelClasses = "block text-sm font-medium text-slate-700 mb-1.5";

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-20">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-4 h-16">
                        <button
                            onClick={() => router.push('/empresas')}
                            className="p-2 rounded-xl hover:bg-slate-100 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-slate-600" />
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl">
                                <Shield className="w-5 h-5 text-white" />
                            </div>
                            <h1 className="text-lg font-bold text-slate-900">Nueva Empresa</h1>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Datos de la Empresa */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Building2 className="w-5 h-5 text-blue-600" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">Datos de la Empresa</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="md:col-span-2">
                                <label className={labelClasses}>Razón Social *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Ej: Minera Los Andes SpA"
                                    className={inputClasses}
                                    required
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>RUT Empresa *</label>
                                <input
                                    type="text"
                                    name="rut"
                                    value={formData.rut}
                                    onChange={handleChange}
                                    placeholder="76.543.210-K"
                                    className={inputClasses}
                                    required
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Industria *</label>
                                <select
                                    name="industry"
                                    value={formData.industry}
                                    onChange={handleChange}
                                    className={inputClasses}
                                    required
                                >
                                    <option value="">Seleccionar...</option>
                                    {industries.map(ind => (
                                        <option key={ind} value={ind}>{ind}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClasses}>Dirección</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Av. Principal 1234, Of. 501"
                                    className={inputClasses}
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Ciudad</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="Concepción"
                                    className={inputClasses}
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Región</label>
                                <select
                                    name="region"
                                    value={formData.region}
                                    onChange={handleChange}
                                    className={inputClasses}
                                >
                                    <option value="">Seleccionar...</option>
                                    {regions.map(reg => (
                                        <option key={reg} value={reg}>{reg}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Contacto Principal */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <User className="w-5 h-5 text-green-600" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">Contacto Principal</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="md:col-span-2">
                                <label className={labelClasses}>Nombre Contacto *</label>
                                <input
                                    type="text"
                                    name="contactPerson"
                                    value={formData.contactPerson}
                                    onChange={handleChange}
                                    placeholder="Romina Ulloa"
                                    className={inputClasses}
                                    required
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Email *</label>
                                <input
                                    type="email"
                                    name="contactEmail"
                                    value={formData.contactEmail}
                                    onChange={handleChange}
                                    placeholder="romina@empresa.cl"
                                    className={inputClasses}
                                    required
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Teléfono</label>
                                <input
                                    type="tel"
                                    name="contactPhone"
                                    value={formData.contactPhone}
                                    onChange={handleChange}
                                    placeholder="+56 9 1234 5678"
                                    className={inputClasses}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Representante Legal */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Briefcase className="w-5 h-5 text-purple-600" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">Representante Legal</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className={labelClasses}>Nombre Representante Legal</label>
                                <input
                                    type="text"
                                    name="legalRepName"
                                    value={formData.legalRepName}
                                    onChange={handleChange}
                                    placeholder="Carlos Mendoza Ríos"
                                    className={inputClasses}
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>RUT Representante Legal</label>
                                <input
                                    type="text"
                                    name="legalRepRut"
                                    value={formData.legalRepRut}
                                    onChange={handleChange}
                                    placeholder="12.345.678-9"
                                    className={inputClasses}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Plan y Estado */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-amber-100 rounded-lg">
                                <FileText className="w-5 h-5 text-amber-600" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">Plan y Estado</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className={labelClasses}>Plan de Suscripción</label>
                                <select
                                    name="subscription"
                                    value={formData.subscription}
                                    onChange={handleChange}
                                    className={inputClasses}
                                >
                                    <option value="basic">Básico</option>
                                    <option value="professional">Profesional</option>
                                    <option value="enterprise">Enterprise</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelClasses}>Estado</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className={inputClasses}
                                >
                                    <option value="active">Activa</option>
                                    <option value="inactive">Inactiva</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4">
                        <button
                            type="button"
                            onClick={() => router.push('/empresas')}
                            className="px-6 py-3 rounded-xl text-slate-600 font-medium hover:bg-white transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
                        >
                            {saving ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Guardar Empresa
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
