'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ElguetaLogo, { ElguetaIcon } from '@/components/ElguetaLogo';
import {
    Shield,
    FileCheck,
    GraduationCap,
    BarChart3,
    Lock,
    Cloud,
    CheckCircle2,
    ArrowRight,
    Users,
    Calendar,
    FileText,
    ChevronDown,
    Sparkles,
    Zap,
    Globe,
    Award,
} from 'lucide-react';

// ═══════════════════════════════════════════════════════
// ANIMATED COUNTER COMPONENT
// ═══════════════════════════════════════════════════════

function AnimatedCounter({ target, suffix = '', duration = 2000 }: { target: number; suffix?: string; duration?: number }) {
    const [count, setCount] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.5 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible) return;
        let start = 0;
        const increment = target / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= target) {
                setCount(target);
                clearInterval(timer);
            } else {
                setCount(Math.floor(start));
            }
        }, 16);
        return () => clearInterval(timer);
    }, [isVisible, target, duration]);

    return <span ref={ref}>{count}{suffix}</span>;
}

// ═══════════════════════════════════════════════════════
// FLOATING PARTICLES BACKGROUND
// ═══════════════════════════════════════════════════════

function FloatingParticles() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 20 }).map((_, i) => (
                <div
                    key={i}
                    className="floating-particle"
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        animationDelay: `${Math.random() * 5}s`,
                        animationDuration: `${6 + Math.random() * 8}s`,
                        width: `${3 + Math.random() * 6}px`,
                        height: `${3 + Math.random() * 6}px`,
                    }}
                />
            ))}
        </div>
    );
}

// ═══════════════════════════════════════════════════════
// MAIN LANDING PAGE
// ═══════════════════════════════════════════════════════

export default function HomePage() {
    const [scrollY, setScrollY] = useState(0);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        setLoaded(true);
        const handleScroll = () => setScrollY(window.scrollY);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const features = [
        {
            icon: FileCheck,
            title: 'Onboarding Inteligente',
            description: 'Checklist automatizado para identificar brechas de cumplimiento y acelerar la implementación de programas compliance.',
            color: 'from-blue-500 to-cyan-500',
            glow: 'rgba(59, 130, 246, 0.15)',
        },
        {
            icon: Calendar,
            title: 'Bitácora Digital',
            description: 'Registro de reuniones quincenales con carga de evidencias, actas automáticas y trazabilidad completa.',
            color: 'from-orange-500 to-red-500',
            glow: 'rgba(249, 115, 22, 0.15)',
        },
        {
            icon: GraduationCap,
            title: 'Academia E-learning',
            description: 'Capacitación con videos, evaluaciones certificadas y seguimiento de progreso por colaborador.',
            color: 'from-purple-500 to-pink-500',
            glow: 'rgba(168, 85, 247, 0.15)',
        },
        {
            icon: BarChart3,
            title: 'Reporting Automático',
            description: 'Generación de informes PDF y dashboards interactivos para directorio y fiscalizadores.',
            color: 'from-emerald-500 to-green-500',
            glow: 'rgba(16, 185, 129, 0.15)',
        },
    ];

    const stats = [
        { value: 150, suffix: '+', label: 'Empresas Protegidas' },
        { value: 98, suffix: '%', label: 'Tasa de Cumplimiento' },
        { value: 5000, suffix: '+', label: 'Colaboradores Capacitados' },
        { value: 12, suffix: '', label: 'Años de Experiencia' },
    ];

    const benefits = [
        { icon: Lock, text: 'Cumplimiento Ley 19.628 (Protección de datos)' },
        { icon: Cloud, text: 'Integración con Google Workspace' },
        { icon: Shield, text: 'Encriptación TLS en tránsito y en reposo' },
        { icon: FileText, text: 'Logs de auditoría para cada modificación' },
        { icon: Globe, text: 'Gestión multitenant (múltiples clientes)' },
        { icon: Zap, text: 'Acceso desde cualquier dispositivo (PWA)' },
    ];

    const logos = [
        'Ley Karin', 'Ley 20.393', 'ISO 37001', 'ISO 37301', 'ISO 14001', 'Ley 19.628',
    ];

    return (
        <div className="min-h-screen bg-white overflow-hidden">
            {/* ═══════════════════ NAVBAR ═══════════════════ */}
            <nav
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrollY > 50
                    ? 'bg-white/90 backdrop-blur-xl shadow-lg shadow-slate-900/5 py-3'
                    : 'bg-transparent py-5'
                    }`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 group">
                        <ElguetaIcon size={36} className="group-hover:scale-105 transition-transform" />
                        <div className="hidden sm:block">
                            <div className="text-base font-extrabold text-slate-900 tracking-wide" style={{ letterSpacing: '1px' }}>
                                ELGUËTA
                            </div>
                            <div className="text-[9px] font-medium text-slate-500 tracking-[2px]">
                                COMPLIANCE & LEGAL
                            </div>
                        </div>
                    </Link>
                    <div className="flex items-center gap-3">
                        <a
                            href="mailto:contacto@elgueta.cl?subject=Solicitud%20de%20Demo%20-%20Compliance%20Pro&body=Hola%2C%20me%20gustar%C3%ADa%20solicitar%20una%20demostraci%C3%B3n%20de%20la%20plataforma%20Compliance%20Pro.%0A%0ANombre%3A%20%0AEmpresa%3A%20%0ATel%C3%A9fono%3A%20"
                            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 
                                     hover:text-slate-900 transition-colors"
                        >
                            Solicitar Demo
                        </a>
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 px-6 py-2.5 text-white rounded-xl 
                                     text-sm font-semibold transition-all shadow-lg shadow-slate-900/10
                                     hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                            style={{ backgroundColor: '#1B2B4B' }}
                        >
                            Iniciar Sesión
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </nav>

            {/* ═══════════════════ HERO SECTION ═══════════════════ */}
            <section
                className="relative min-h-screen flex items-center justify-center overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #0A1628 0%, #1B2B4B 50%, #0D1B36 100%)' }}
            >
                {/* Animated mesh gradients */}
                <div
                    className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full opacity-20"
                    style={{
                        background: 'radial-gradient(circle, #E8461E 0%, transparent 70%)',
                        filter: 'blur(120px)',
                        transform: `translateY(${scrollY * 0.1}px)`,
                    }}
                />
                <div
                    className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full opacity-15"
                    style={{
                        background: 'radial-gradient(circle, #3B82F6 0%, transparent 70%)',
                        filter: 'blur(100px)',
                        transform: `translateY(${scrollY * -0.05}px)`,
                    }}
                />
                {/* Grid pattern overlay */}
                <div
                    className="absolute inset-0"
                    style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px' }}
                />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 text-center relative">
                    {/* Animated Logo Entry */}
                    <div
                        className={`transition-all duration-1000 ease-out ${loaded ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
                            }`}
                    >
                        <div className="flex justify-center mb-10">
                            <ElguetaLogo variant="white" size="xl" animated />
                        </div>
                    </div>

                    {/* Tagline with reveal animation */}
                    <div
                        className={`transition-all duration-1000 delay-[600ms] ease-out ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                            }`}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-8">
                            <Sparkles className="w-4 h-4 text-elgueta-orange" />
                            <span className="text-sm text-white/70 font-medium">
                                Plataforma SaaS de Cumplimiento Normativo
                            </span>
                        </div>
                    </div>

                    {/* Hero heading */}
                    <h1
                        className={`text-4xl sm:text-5xl lg:text-7xl font-bold mb-8 text-white text-balance leading-tight
                                   transition-all duration-1000 delay-[800ms] ease-out ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                            }`}
                    >
                        Gestión de Cumplimiento{' '}
                        <br className="hidden sm:block" />
                        <span className="bg-gradient-to-r from-[#E8461E] via-[#FF6B3D] to-[#E8461E] bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x">
                            Penal y Laboral
                        </span>
                    </h1>

                    <p
                        className={`text-lg sm:text-xl text-white/60 mb-12 max-w-3xl mx-auto text-balance
                                   transition-all duration-1000 delay-[1000ms] ease-out ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                            }`}
                    >
                        Automatiza el cumplimiento normativo de tu empresa con herramientas inteligentes
                        de capacitación, reportes y gestión de evidencias — todo en una sola plataforma.
                    </p>

                    {/* CTA Buttons */}
                    <div
                        className={`flex flex-col sm:flex-row gap-4 justify-center items-center mb-16
                                   transition-all duration-1000 delay-[1200ms] ease-out ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                            }`}
                    >
                        <Link
                            href="/login"
                            className="group inline-flex items-center gap-3 px-8 py-4 text-white rounded-2xl 
                                     text-lg font-semibold transition-all shadow-2xl
                                     hover:-translate-y-1 active:translate-y-0"
                            style={{ backgroundColor: '#E8461E' }}
                        >
                            Comenzar Ahora
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <a
                            href="mailto:contacto@elgueta.cl?subject=Solicitud%20de%20Demo%20-%20Compliance%20Pro&body=Hola%2C%20me%20gustar%C3%ADa%20solicitar%20una%20demostraci%C3%B3n%20de%20la%20plataforma%20Compliance%20Pro.%0A%0ANombre%3A%20%0AEmpresa%3A%20%0ATel%C3%A9fono%3A%20"
                            className="inline-flex items-center gap-3 px-8 py-4 bg-white/5 text-white border border-white/15 
                                     rounded-2xl text-lg font-semibold hover:bg-white/10 transition-all backdrop-blur-sm
                                     hover:-translate-y-1 active:translate-y-0"
                        >
                            <Users className="w-5 h-5" />
                            Solicitar Demo
                        </a>
                    </div>

                    {/* Scroll indicator */}
                    <div className={`transition-all duration-1000 delay-[1500ms] ${loaded ? 'opacity-100' : 'opacity-0'}`}>
                        <button
                            onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
                            className="inline-flex flex-col items-center gap-2 text-white/30 hover:text-white/50 transition-colors"
                        >
                            <span className="text-xs font-medium tracking-widest uppercase">Descubre más</span>
                            <ChevronDown className="w-5 h-5 animate-bounce" />
                        </button>
                    </div>
                </div>
            </section>

            {/* ═══════════════════ NORMATIVE COMPLIANCE TICKER ═══════════════════ */}
            <section className="relative -mt-1 py-6 border-t border-white/5" style={{ backgroundColor: '#0A1628' }}>
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center gap-8 overflow-hidden">
                        <span className="text-xs font-medium text-white/30 uppercase tracking-widest whitespace-nowrap flex-shrink-0">
                            Normativas Cubiertas
                        </span>
                        <div className="flex gap-8 animate-scroll-x">
                            {[...logos, ...logos].map((logo, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/5 whitespace-nowrap flex-shrink-0"
                                >
                                    <Award className="w-4 h-4 text-elgueta-orange" />
                                    <span className="text-sm font-medium text-white/60">{logo}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════ STATS SECTION ═══════════════════ */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 to-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {stats.map((stat, index) => (
                            <div
                                key={stat.label}
                                className="relative text-center p-8 rounded-2xl bg-white border border-slate-100 
                                         shadow-lg shadow-slate-900/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className="text-4xl sm:text-5xl font-bold text-navy mb-2">
                                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                                </div>
                                <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════ FEATURES SECTION ═══════════════════ */}
            <section className="py-24 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ backgroundColor: 'rgba(232, 70, 30, 0.1)' }}>
                            <Zap className="w-4 h-4 text-elgueta-orange" />
                            <span className="text-sm font-semibold text-elgueta-orange">Módulos Core</span>
                        </div>
                        <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
                            Todo lo que necesitas para{' '}
                            <span className="text-navy">cumplir</span>
                        </h2>
                        <p className="text-xl text-slate-500 max-w-2xl mx-auto">
                            Herramientas diseñadas por expertos en compliance para simplificar
                            la gestión normativa de tu empresa.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {features.map((feature, index) => (
                            <div
                                key={feature.title}
                                className="group relative p-8 rounded-3xl bg-white border border-slate-100 
                                         shadow-lg shadow-slate-900/5 hover:shadow-2xl hover:-translate-y-1 
                                         transition-all duration-500 overflow-hidden"
                                style={{ animationDelay: `${index * 0.15}s` }}
                            >
                                {/* Glow effect on hover */}
                                <div
                                    className="absolute -top-20 -right-20 w-40 h-40 rounded-full opacity-0 group-hover:opacity-100 
                                             transition-opacity duration-500 blur-[60px]"
                                    style={{ background: feature.glow }}
                                />
                                <div className="relative z-10">
                                    <div
                                        className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} p-4 mb-6 
                                                  group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 
                                                  shadow-lg`}
                                    >
                                        <feature.icon className="w-full h-full text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                                    <p className="text-slate-600 leading-relaxed">{feature.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════ BENEFITS SECTION ═══════════════════ */}
            <section
                className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #0A1628 0%, #1B2B4B 50%, #0D1B36 100%)' }}
            >
                {/* Background decorations */}
                <div className="absolute top-1/2 right-0 w-[500px] h-[500px] rounded-full opacity-10 blur-[100px]"
                    style={{ background: 'radial-gradient(circle, #E8461E, transparent)' }}
                />
                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
                                <Shield className="w-4 h-4 text-elgueta-orange" />
                                <span className="text-sm font-semibold text-white/70">Seguridad Empresarial</span>
                            </div>
                            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6 leading-tight">
                                Seguridad y Cumplimiento{' '}
                                <span className="text-elgueta-orange">Garantizado</span>
                            </h2>
                            <p className="text-lg text-white/50 mb-10">
                                Diseñado para cumplir con los más altos estándares de seguridad
                                y protección de datos personales en Chile y Latinoamérica.
                            </p>
                            <div className="space-y-4">
                                {benefits.map((benefit, index) => (
                                    <div
                                        key={benefit.text}
                                        className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5
                                                 hover:bg-white/10 hover:border-white/10 transition-all duration-300 group"
                                    >
                                        <div className="p-2 rounded-lg transition-colors" style={{ backgroundColor: 'rgba(232, 70, 30, 0.1)' }}>
                                            <benefit.icon className="w-5 h-5 text-elgueta-orange" />
                                        </div>
                                        <span className="text-white/70 group-hover:text-white/90 transition-colors font-medium">
                                            {benefit.text}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { icon: Lock, title: 'Encriptación TLS', desc: 'Datos protegidos en tránsito y reposo', gradient: 'from-blue-500/10 to-cyan-500/10' },
                                { icon: Cloud, title: 'Google Cloud', desc: 'Infraestructura empresarial de clase mundial', gradient: 'from-emerald-500/10 to-green-500/10' },
                                { icon: Shield, title: 'Ley 19.628', desc: 'Cumplimiento normativo garantizado', gradient: 'from-purple-500/10 to-pink-500/10' },
                                { icon: FileText, title: 'Auditoría', desc: 'Logs completos de todas las acciones', gradient: 'from-orange-500/10 to-red-500/10' },
                            ].map((card) => (
                                <div
                                    key={card.title}
                                    className={`p-6 rounded-2xl bg-gradient-to-br ${card.gradient} border border-white/5 
                                              backdrop-blur-sm hover:border-white/15 transition-all duration-300 
                                              hover:-translate-y-1 group`}
                                >
                                    <card.icon className="w-10 h-10 text-white/60 mb-4 group-hover:text-white/80 group-hover:scale-110 transition-all" />
                                    <h4 className="font-bold text-white mb-2">{card.title}</h4>
                                    <p className="text-sm text-white/40 group-hover:text-white/60 transition-colors">{card.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════ CTA SECTION ═══════════════════ */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
                <div className="max-w-4xl mx-auto">
                    <div className="relative p-12 sm:p-16 rounded-3xl text-center overflow-hidden" style={{ background: 'linear-gradient(135deg, #1B2B4B, #0A1628)' }}>
                        {/* Decorative elements */}
                        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 blur-[80px]"
                            style={{ background: '#E8461E' }}
                        />
                        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10 blur-[60px]"
                            style={{ background: '#3B82F6' }}
                        />

                        <div className="relative z-10">
                            <div className="flex justify-center mb-8">
                                <ElguetaLogo variant="white" size="md" />
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                                ¿Listo para transformar tu gestión de cumplimiento?
                            </h2>
                            <p className="text-lg text-white/50 mb-10 max-w-2xl mx-auto">
                                Únete a las empresas que confían en Elgueta Compliance & Legal
                                para proteger su operación.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    href="/login"
                                    className="group inline-flex items-center gap-3 px-8 py-4 text-white rounded-2xl 
                                             text-lg font-semibold transition-all shadow-2xl
                                             hover:-translate-y-1"
                                    style={{ backgroundColor: '#E8461E' }}
                                >
                                    Comenzar Ahora
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <a
                                    href="mailto:contacto@elgueta.cl?subject=Solicitud%20de%20Demo%20-%20Compliance%20Pro&body=Hola%2C%20me%20gustar%C3%ADa%20solicitar%20una%20demostraci%C3%B3n%20de%20la%20plataforma%20Compliance%20Pro.%0A%0ANombre%3A%20%0AEmpresa%3A%20%0ATel%C3%A9fono%3A%20"
                                    className="inline-flex items-center gap-3 px-8 py-4 bg-white/10 text-white border border-white/20 
                                             rounded-2xl text-lg font-medium hover:bg-white/15 transition-all hover:-translate-y-1"
                                >
                                    Solicitar Demo
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════ FOOTER ═══════════════════ */}
            <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-white/5" style={{ backgroundColor: '#0A1628' }}>
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-3">
                            <ElguetaIcon size={28} />
                            <span className="text-sm text-white/40">
                                © 2026 Elgueta Compliance & Legal. Todos los derechos reservados.
                            </span>
                        </div>
                        <div className="flex items-center gap-6">
                            <a href="#" className="text-sm text-white/30 hover:text-white/60 transition-colors">Términos</a>
                            <a href="#" className="text-sm text-white/30 hover:text-white/60 transition-colors">Privacidad</a>
                            <a href="mailto:contacto@elgueta.cl" className="text-sm text-white/30 hover:text-white/60 transition-colors">Contacto</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* ═══════════════════ INLINE STYLES ═══════════════════ */}
            <style jsx>{`
                @keyframes gradient-x {
                    0%, 100% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                }
                .animate-gradient-x {
                    animation: gradient-x 3s ease-in-out infinite;
                }
                @keyframes float-particle {
                    0%, 100% { 
                        transform: translateY(0) translateX(0); 
                        opacity: 0;
                    }
                    10% { opacity: 0.4; }
                    90% { opacity: 0.4; }
                    50% { 
                        transform: translateY(-60px) translateX(30px);
                    }
                }
                .floating-particle {
                    position: absolute;
                    background: rgba(232, 70, 30, 0.3);
                    border-radius: 50%;
                    animation: float-particle 8s ease-in-out infinite;
                }
                @keyframes scroll-x {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-scroll-x {
                    animation: scroll-x 30s linear infinite;
                    display: flex;
                    gap: 2rem;
                }
            `}</style>
        </div>
    );
}
