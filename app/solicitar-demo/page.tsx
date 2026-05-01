'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import ElguetaLogo, { ElguetaIcon } from '@/components/ElguetaLogo';
import {
    ArrowLeft,
    Send,
    CheckCircle2,
    Building2,
    User,
    Mail,
    Phone,
    Briefcase,
    Users,
    MessageSquare,
    Shield,
    FileCheck,
    GraduationCap,
    BarChart3,
    Sparkles,
} from 'lucide-react';

const companySize = [
    { value: '1-10', label: '1 - 10 empleados' },
    { value: '11-50', label: '11 - 50 empleados' },
    { value: '51-200', label: '51 - 200 empleados' },
    { value: '201-500', label: '201 - 500 empleados' },
    { value: '500+', label: 'Más de 500 empleados' },
];

interface FormData {
    nombre: string;
    email: string;
    empresa: string;
    cargo: string;
    telefono: string;
    empleados: string;
    mensaje: string;
}

export default function SolicitarDemoPage() {
    const [form, setForm] = useState<FormData>({
        nombre: '',
        email: '',
        empresa: '',
        cargo: '',
        telefono: '',
        empleados: '',
        mensaje: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [consent, setConsent] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            // Validate via API route
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Error al enviar la solicitud');
            }

            // Save to Firestore (no hardcoded emails — use Cloud Functions for notifications)
            await addDoc(collection(db, 'demo_requests'), {
                ...form,
                status: 'pending',
                source: 'website',
                consentGiven: true,
                consentTimestamp: new Date().toISOString(),
                createdAt: serverTimestamp(),
            });

            setSubmitted(true);
        } catch (err: any) {
            setError(err.message || 'Error al enviar. Intenta nuevamente.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel - Brand & Benefits */}
            <div className="hidden lg:flex lg:w-[45%] relative items-center justify-center overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #0A1628 0%, #1B2B4B 50%, #0D1B36 100%)' }}
            >
                {/* Background decorations */}
                <div className="absolute top-1/4 right-0 w-[400px] h-[400px] rounded-full opacity-10 blur-[100px]"
                    style={{ background: 'radial-gradient(circle, #E8461E, transparent)' }}
                />
                <div className="absolute bottom-0 left-1/4 w-[300px] h-[300px] rounded-full opacity-10 blur-[80px]"
                    style={{ background: 'radial-gradient(circle, #3B82F6, transparent)' }}
                />
                <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[length:40px_40px]" />

                <div className="relative z-10 p-12 max-w-lg">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                    >
                        <ElguetaLogo variant="white" size="lg" animated />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="mt-10"
                    >
                        <h2 className="text-2xl font-bold text-white mb-3">
                            Descubre cómo podemos ayudarte
                        </h2>
                        <p className="text-white/50 text-base mb-10">
                            Agenda una demostración personalizada y conoce todas las herramientas
                            que tenemos para tu empresa.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                        className="space-y-4"
                    >
                        {[
                            { icon: FileCheck, text: 'Onboarding inteligente y checklist automatizado' },
                            { icon: GraduationCap, text: 'Academia E-learning con certificaciones' },
                            { icon: BarChart3, text: 'Reporting automático para directorio' },
                            { icon: Shield, text: 'Gestión de evidencias y bitácora digital' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(232, 70, 30, 0.15)' }}>
                                    <item.icon className="w-4 h-4 text-[#E8461E]" />
                                </div>
                                <span className="text-sm text-white/70 font-medium">{item.text}</span>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-50 p-6 sm:p-12 overflow-y-auto">
                <div className="w-full max-w-lg">
                    {/* Back to home */}
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-600 transition-colors mb-8"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Volver al inicio
                    </Link>

                    <AnimatePresence mode="wait">
                        {submitted ? (
                            /* ═══════ SUCCESS STATE ═══════ */
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5, ease: 'easeOut' }}
                                className="text-center py-12"
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                                    className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6"
                                >
                                    <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                                </motion.div>

                                <h2 className="text-3xl font-bold text-slate-900 mb-3">
                                    ¡Solicitud Enviada!
                                </h2>
                                <p className="text-slate-500 text-lg mb-2 max-w-sm mx-auto">
                                    Gracias por tu interés en Compliance Pro.
                                </p>
                                <p className="text-slate-400 text-sm mb-8 max-w-sm mx-auto">
                                    Nuestro equipo se pondrá en contacto contigo dentro de las próximas 24 horas
                                    para agendar tu demostración personalizada.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    <Link
                                        href="/"
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 text-white rounded-xl 
                                                 text-sm font-semibold transition-all shadow-lg
                                                 hover:-translate-y-0.5"
                                        style={{ backgroundColor: '#1B2B4B' }}
                                    >
                                        Volver al Inicio
                                    </Link>
                                </div>
                            </motion.div>
                        ) : (
                            /* ═══════ FORM STATE ═══════ */
                            <motion.div
                                key="form"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                            >
                                {/* Logo for mobile */}
                                <div className="flex justify-center mb-6 lg:hidden">
                                    <ElguetaLogo variant="dark" size="md" />
                                </div>

                                {/* Header */}
                                <div className="mb-8">
                                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E8461E]/10 mb-4">
                                        <Sparkles className="w-3.5 h-3.5 text-[#E8461E]" />
                                        <span className="text-xs font-semibold text-[#E8461E]">Demo Gratuita</span>
                                    </div>
                                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
                                        Solicitar Demostración
                                    </h1>
                                    <p className="text-slate-500">
                                        Completa el formulario y te contactaremos para agendar una demo personalizada.
                                    </p>
                                </div>

                                {/* Error */}
                                <AnimatePresence>
                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700"
                                        >
                                            {error}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Form */}
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    {/* Nombre + Email */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Nombre completo *
                                            </label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    type="text"
                                                    name="nombre"
                                                    required
                                                    value={form.nombre}
                                                    onChange={handleChange}
                                                    placeholder="Juan Pérez"
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 
                                                             bg-white text-slate-900 text-sm
                                                             focus:ring-2 focus:ring-[#1B2B4B]/20 focus:border-[#1B2B4B] 
                                                             transition-all outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Email corporativo *
                                            </label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    type="email"
                                                    name="email"
                                                    required
                                                    value={form.email}
                                                    onChange={handleChange}
                                                    placeholder="juan@empresa.cl"
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 
                                                             bg-white text-slate-900 text-sm
                                                             focus:ring-2 focus:ring-[#1B2B4B]/20 focus:border-[#1B2B4B] 
                                                             transition-all outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Empresa + Cargo */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Empresa *
                                            </label>
                                            <div className="relative">
                                                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    type="text"
                                                    name="empresa"
                                                    required
                                                    value={form.empresa}
                                                    onChange={handleChange}
                                                    placeholder="Minera Los Andes SpA"
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 
                                                             bg-white text-slate-900 text-sm
                                                             focus:ring-2 focus:ring-[#1B2B4B]/20 focus:border-[#1B2B4B] 
                                                             transition-all outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Cargo *
                                            </label>
                                            <div className="relative">
                                                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    type="text"
                                                    name="cargo"
                                                    required
                                                    value={form.cargo}
                                                    onChange={handleChange}
                                                    placeholder="Gerente de Compliance"
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 
                                                             bg-white text-slate-900 text-sm
                                                             focus:ring-2 focus:ring-[#1B2B4B]/20 focus:border-[#1B2B4B] 
                                                             transition-all outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Teléfono + Empleados */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Teléfono *
                                            </label>
                                            <div className="relative">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    type="tel"
                                                    name="telefono"
                                                    required
                                                    value={form.telefono}
                                                    onChange={handleChange}
                                                    placeholder="+56 9 1234 5678"
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 
                                                             bg-white text-slate-900 text-sm
                                                             focus:ring-2 focus:ring-[#1B2B4B]/20 focus:border-[#1B2B4B] 
                                                             transition-all outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Tamaño empresa *
                                            </label>
                                            <div className="relative">
                                                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <select
                                                    name="empleados"
                                                    required
                                                    value={form.empleados}
                                                    onChange={handleChange}
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 
                                                             bg-white text-slate-900 text-sm appearance-none
                                                             focus:ring-2 focus:ring-[#1B2B4B]/20 focus:border-[#1B2B4B] 
                                                             transition-all outline-none"
                                                >
                                                    <option value="">Seleccionar...</option>
                                                    {companySize.map(s => (
                                                        <option key={s.value} value={s.value}>{s.label}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Mensaje */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Mensaje <span className="text-slate-400">(opcional)</span>
                                        </label>
                                        <div className="relative">
                                            <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                                            <textarea
                                                name="mensaje"
                                                rows={3}
                                                value={form.mensaje}
                                                onChange={handleChange}
                                                placeholder="Cuéntanos brevemente qué necesitas..."
                                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 
                                                         bg-white text-slate-900 text-sm resize-none
                                                         focus:ring-2 focus:ring-[#1B2B4B]/20 focus:border-[#1B2B4B] 
                                                         transition-all outline-none"
                                            />
                                        </div>
                                    </div>

                                    {/* 🔒 FIX-04: Consent Checkbox (Ley 19.628) */}
                                    <div className="flex items-start gap-3">
                                        <input
                                            type="checkbox"
                                            id="consent"
                                            checked={consent}
                                            onChange={(e) => setConsent(e.target.checked)}
                                            required
                                            className="mt-1 w-4 h-4 rounded border-slate-300 text-[#1B2B4B] 
                                                     focus:ring-[#1B2B4B] cursor-pointer flex-shrink-0"
                                        />
                                        <label htmlFor="consent" className="text-xs text-slate-500 cursor-pointer leading-relaxed">
                                            Autorizo a Elgueta Compliance & Legal a tratar mis datos personales
                                            para contactarme y agendar una demostración, conforme a la{' '}
                                            <a href="/privacidad" target="_blank" className="text-[#1B2B4B] font-semibold hover:underline">
                                                Política de Privacidad
                                            </a>{' '}
                                            y la Ley 19.628 sobre Protección de Datos Personales. Puedo revocar
                                            este consentimiento en cualquier momento escribiendo a{' '}
                                            <span className="font-medium">privacidad@elgueta.cl</span>.
                                        </label>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={submitting || !consent}
                                        className="w-full flex items-center justify-center gap-3 py-4 px-6 
                                                 text-white rounded-2xl text-base font-semibold transition-all
                                                 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0
                                                 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                                        style={{ backgroundColor: '#E8461E' }}
                                    >
                                        {submitting ? (
                                            <>
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                                                Enviando solicitud...
                                            </>
                                        ) : (
                                            <>
                                                <Send className="w-5 h-5" />
                                                Solicitar Demo Gratuita
                                            </>
                                        )}
                                    </button>

                                    {/* Legal links */}
                                    <p className="text-xs text-center text-slate-400 mt-4">
                                        Al enviar este formulario, aceptas nuestros{' '}
                                        <a href="/terminos" className="text-slate-500 hover:underline">Términos de Servicio</a>{' '}
                                        y nuestra{' '}
                                        <a href="/privacidad" className="text-slate-500 hover:underline">Política de Privacidad</a>.
                                    </p>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Footer */}
                    <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                        <p className="text-xs text-slate-400">
                            © 2026 Elgueta Compliance & Legal. Todos los derechos reservados.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
