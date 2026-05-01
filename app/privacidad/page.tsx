'use client';

import Link from 'next/link';
import { ArrowLeft, Shield, Lock, Eye, Trash2, Mail } from 'lucide-react';

export default function PrivacidadPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
            {/* Header */}
            <header className="border-b border-slate-200/60 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Volver al inicio
                    </Link>
                    <Shield className="w-5 h-5 text-primary-600" />
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-12">
                <div className="mb-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 mb-4">
                        <Lock className="w-3.5 h-3.5 text-primary-600" />
                        <span className="text-xs font-semibold text-primary-700">Ley 19.628</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
                        Política de Privacidad
                    </h1>
                    <p className="text-slate-500">
                        Última actualización: 30 de abril de 2026
                    </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-8 sm:p-10 space-y-8">
                    {/* 1. Responsable */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">1. Responsable del Tratamiento de Datos</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            El responsable del tratamiento de datos personales es <strong>Elgueta Compliance & Legal</strong>,
                            con domicilio en Santiago, Chile. Para cualquier consulta relacionada con esta política,
                            puede contactarnos al correo electrónico:{' '}
                            <a href="mailto:privacidad@elgueta.cl" className="text-primary-600 hover:underline">
                                privacidad@elgueta.cl
                            </a>.
                        </p>
                    </section>

                    {/* 2. Datos recopilados */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">2. Datos Personales que Recopilamos</h2>
                        <p className="text-sm text-slate-600 leading-relaxed mb-3">
                            Recopilamos los siguientes datos personales, siempre con su consentimiento explícito:
                        </p>
                        <ul className="space-y-2">
                            {[
                                'Nombre completo y cargo',
                                'Correo electrónico corporativo',
                                'Número de teléfono',
                                'Nombre de empresa y RUT empresarial',
                                'Datos de uso de la plataforma (logs de acceso)',
                            ].map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* 3. Finalidad */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">3. Finalidad del Tratamiento</h2>
                        <p className="text-sm text-slate-600 leading-relaxed mb-3">
                            Los datos personales son utilizados exclusivamente para:
                        </p>
                        <ul className="space-y-2">
                            {[
                                'Prestación del servicio de gestión de cumplimiento normativo',
                                'Comunicaciones relacionadas con su cuenta y actualizaciones del servicio',
                                'Generación de reportes de cumplimiento para la empresa del cliente',
                                'Mejora continua de la plataforma',
                                'Cumplimiento de obligaciones legales (Ley 20.393, Ley Karin 21.643)',
                            ].map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* 4. Base legal */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">4. Base Legal</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            El tratamiento de datos se realiza en conformidad con la{' '}
                            <strong>Ley 19.628 sobre Protección de la Vida Privada</strong> de Chile.
                            La base legal para el tratamiento es el <strong>consentimiento explícito</strong> del
                            titular, otorgado al momento de registrarse en la plataforma o solicitar una demostración.
                        </p>
                    </section>

                    {/* 5. Derechos ARCO */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">5. Derechos del Titular (ARCO)</h2>
                        <p className="text-sm text-slate-600 leading-relaxed mb-4">
                            Conforme a la ley vigente, usted tiene los siguientes derechos sobre sus datos personales:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[
                                { icon: Eye, title: 'Acceso', desc: 'Solicitar información sobre los datos que tenemos sobre usted' },
                                { icon: Mail, title: 'Rectificación', desc: 'Corregir datos personales inexactos o incompletos' },
                                { icon: Trash2, title: 'Cancelación', desc: 'Solicitar la eliminación de sus datos personales' },
                                { icon: Shield, title: 'Oposición', desc: 'Oponerse al tratamiento de sus datos en ciertos casos' },
                            ].map((right) => (
                                <div key={right.title} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <right.icon className="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">{right.title}</p>
                                        <p className="text-xs text-slate-500">{right.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed mt-4">
                            Para ejercer estos derechos, envíe un correo a{' '}
                            <a href="mailto:privacidad@elgueta.cl" className="text-primary-600 hover:underline">
                                privacidad@elgueta.cl
                            </a>{' '}
                            con el asunto &quot;Solicitud ARCO&quot;, indicando su nombre completo y la acción solicitada.
                            Responderemos en un plazo máximo de 15 días hábiles.
                        </p>
                    </section>

                    {/* 6. Seguridad */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">6. Medidas de Seguridad</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Implementamos medidas técnicas y organizativas adecuadas para proteger sus datos,
                            incluyendo: cifrado AES-256 en tránsito y en reposo, autenticación multifactor,
                            aislamiento de datos por empresa (multi-tenant), control de acceso basado en roles,
                            y auditoría de accesos.
                        </p>
                    </section>

                    {/* 7. Retención */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">7. Retención de Datos</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Los datos personales se conservan durante la vigencia de la relación contractual
                            y por un período adicional de 5 años para cumplir con obligaciones legales de
                            la Ley 20.393 (responsabilidad penal empresarial). Al término de este período,
                            los datos serán eliminados de forma segura.
                        </p>
                    </section>

                    {/* 8. Cookies */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">8. Uso de Cookies</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Utilizamos cookies estrictamente necesarias para el funcionamiento de la plataforma:
                            cookies de sesión (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded">__session</code>)
                            y cookies de demostración. No utilizamos cookies de seguimiento ni publicidad.
                        </p>
                    </section>

                    {/* 9. Contacto */}
                    <section className="bg-primary-50/50 -mx-8 sm:-mx-10 px-8 sm:px-10 py-6 rounded-xl border border-primary-100">
                        <h2 className="text-xl font-bold text-slate-900 mb-3">9. Contacto</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Si tiene preguntas sobre esta política o sobre el tratamiento de sus datos personales,
                            puede contactarnos a:
                        </p>
                        <div className="mt-3 space-y-1">
                            <p className="text-sm text-slate-700">
                                📧 <a href="mailto:privacidad@elgueta.cl" className="text-primary-600 hover:underline">privacidad@elgueta.cl</a>
                            </p>
                            <p className="text-sm text-slate-700">
                                🏢 Elgueta Compliance & Legal — Santiago, Chile
                            </p>
                        </div>
                    </section>
                </div>
            </main>

            <footer className="border-t border-slate-200/60 py-6 text-center">
                <p className="text-xs text-slate-400">
                    © 2026 Elgueta Compliance & Legal. Todos los derechos reservados.
                </p>
            </footer>
        </div>
    );
}
