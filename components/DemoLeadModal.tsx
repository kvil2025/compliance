'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Building2, ChevronRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface DemoLeadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function DemoLeadModal({ isOpen, onClose, onSuccess }: DemoLeadModalProps) {
    const { registerDemoLead } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', company: '' });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Guardar en Firestore en background — nunca bloquea el acceso
        registerDemoLead(formData).catch((err) =>
            console.error('Error guardando lead:', err)
        );
        // Dar acceso de inmediato
        onSuccess();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-[101] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="w-full max-w-md bg-[#0B1221]/90 backdrop-blur-xl border border-white/10
                                     rounded-3xl shadow-2xl pointer-events-auto overflow-hidden"
                        >
                            {/* Header */}
                            <div className="relative pt-8 pb-6 px-8 border-b border-white/5 bg-gradient-to-b from-white/5 to-transparent">
                                <button
                                    onClick={onClose}
                                    className="absolute top-4 right-4 p-2 text-white/40 hover:text-white transition-colors"
                                >
                                    <X size={20} />
                                </button>
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-bold text-white tracking-tight">Solicitar Demo</h3>
                                    <p className="text-white/50 text-sm">
                                        Ingresa tus datos para acceder a la plataforma de demostración.
                                    </p>
                                </div>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="p-8 space-y-5">
                                {/* Name */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-white/40 uppercase tracking-wider ml-1">
                                        Nombre Completo
                                    </label>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#FF5722] transition-colors">
                                            <User size={18} />
                                        </div>
                                        <input
                                            required
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="Juan Pérez"
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4
                                                     text-white placeholder:text-white/20 focus:outline-none focus:ring-2
                                                     focus:ring-[#FF5722]/50 focus:border-[#FF5722] transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-white/40 uppercase tracking-wider ml-1">
                                        Correo Corporativo
                                    </label>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#FF5722] transition-colors">
                                            <Mail size={18} />
                                        </div>
                                        <input
                                            required
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="juan@empresa.cl"
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4
                                                     text-white placeholder:text-white/20 focus:outline-none focus:ring-2
                                                     focus:ring-[#FF5722]/50 focus:border-[#FF5722] transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Company */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-white/40 uppercase tracking-wider ml-1">
                                        Empresa (Opcional)
                                    </label>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#FF5722] transition-colors">
                                            <Building2 size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            value={formData.company}
                                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                            placeholder="Nombre de tu organización"
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4
                                                     text-white placeholder:text-white/20 focus:outline-none focus:ring-2
                                                     focus:ring-[#FF5722]/50 focus:border-[#FF5722] transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Submit */}
                                <button
                                    disabled={isSubmitting}
                                    type="submit"
                                    className="w-full bg-[#FF5722] hover:bg-[#E64A19] disabled:bg-white/10
                                             disabled:text-white/20 text-white rounded-2xl py-4 font-bold
                                             shadow-lg shadow-[#FF5722]/20 transition-all flex items-center
                                             justify-center gap-2 group mt-4"
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="animate-spin" size={20} />
                                    ) : (
                                        <>
                                            Acceder al Demo
                                            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>

                                <p className="text-[10px] text-center text-white/30 mt-2 px-4">
                                    Al continuar, aceptas que tus datos sean procesados para fines de demostración y contacto comercial de Elguëta Compliance.
                                </p>
                            </form>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
