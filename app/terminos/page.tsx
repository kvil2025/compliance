'use client';

import Link from 'next/link';
import { ArrowLeft, FileText, Scale } from 'lucide-react';

export default function TerminosPage() {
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
                    <Scale className="w-5 h-5 text-primary-600" />
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-12">
                <div className="mb-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 mb-4">
                        <FileText className="w-3.5 h-3.5 text-primary-600" />
                        <span className="text-xs font-semibold text-primary-700">Contrato de Servicio</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
                        Términos y Condiciones de Uso
                    </h1>
                    <p className="text-slate-500">
                        Última actualización: 30 de abril de 2026
                    </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-8 sm:p-10 space-y-8">
                    {/* 1. Generalidades */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">1. Generalidades</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Los presentes Términos y Condiciones regulan el uso de la plataforma <strong>Compliance Pro</strong>,
                            propiedad de <strong>Elgueta Compliance & Legal</strong>. Al acceder y utilizar esta plataforma,
                            el usuario acepta quedar vinculado por estos términos. Si no está de acuerdo con alguna
                            disposición, debe abstenerse de utilizar el servicio.
                        </p>
                    </section>

                    {/* 2. Definiciones */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">2. Definiciones</h2>
                        <div className="space-y-3">
                            {[
                                { term: 'Plataforma', def: 'El software SaaS Compliance Pro, accesible vía web.' },
                                { term: 'Cliente', def: 'La empresa u organización que contrata el servicio.' },
                                { term: 'Usuario', def: 'Toda persona autorizada por el Cliente para acceder a la Plataforma.' },
                                { term: 'Datos del Cliente', def: 'Toda información ingresada por el Cliente y sus Usuarios en la Plataforma.' },
                            ].map((item) => (
                                <div key={item.term} className="flex items-start gap-2 text-sm text-slate-600">
                                    <span className="font-semibold text-slate-800 min-w-[100px]">{item.term}:</span>
                                    <span>{item.def}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* 3. Servicio */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">3. Descripción del Servicio</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Compliance Pro es una plataforma de gestión de cumplimiento normativo que permite a las
                            empresas administrar sus obligaciones legales en materias de prevención de delitos
                            (Ley 20.393), acoso laboral (Ley Karin 21.643), seguridad y salud ocupacional
                            (Ley 16.744), y protección de datos personales (Ley 19.628), entre otras normativas
                            aplicables en Chile.
                        </p>
                    </section>

                    {/* 4. Obligaciones del Cliente */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">4. Obligaciones del Cliente</h2>
                        <ul className="space-y-2">
                            {[
                                'Mantener la confidencialidad de sus credenciales de acceso.',
                                'No compartir el acceso a la plataforma con terceros no autorizados.',
                                'Ingresar información veraz y actualizada.',
                                'Cumplir con la legislación vigente en el uso de la plataforma.',
                                'No realizar actividades que comprometan la seguridad o disponibilidad del servicio.',
                            ].map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* 5. Propiedad de datos */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">5. Propiedad de los Datos</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Los Datos del Cliente son y seguirán siendo propiedad exclusiva del Cliente.
                            Elgueta Compliance & Legal no accederá a los datos del Cliente salvo por necesidades
                            técnicas de soporte, previa autorización. Al término de la relación contractual,
                            el Cliente podrá solicitar la exportación o eliminación de sus datos.
                        </p>
                    </section>

                    {/* 6. Disponibilidad */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">6. Disponibilidad del Servicio</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Nos esforzamos por mantener una disponibilidad del 99.5% mensual. Las ventanas de
                            mantenimiento programado serán notificadas con al menos 48 horas de anticipación.
                            No seremos responsables por interrupciones causadas por fuerza mayor, fallas de
                            terceros proveedores, o uso indebido del servicio.
                        </p>
                    </section>

                    {/* 7. Limitación de responsabilidad */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">7. Limitación de Responsabilidad</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            La plataforma es una <strong>herramienta de gestión</strong> y no constituye asesoría legal.
                            El cumplimiento normativo efectivo es responsabilidad del Cliente. Elgueta Compliance
                            & Legal no será responsable por decisiones tomadas basándose exclusivamente en la
                            información proporcionada por la plataforma. El Cliente debe contar con asesoría
                            legal independiente.
                        </p>
                    </section>

                    {/* 8. Propiedad intelectual */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">8. Propiedad Intelectual</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Todo el software, diseño, contenido educativo y material incluido en la plataforma
                            es propiedad intelectual de Elgueta Compliance & Legal y está protegido por la
                            legislación chilena e internacional aplicable.
                        </p>
                    </section>

                    {/* 9. Ley aplicable */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">9. Legislación Aplicable y Jurisdicción</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Estos términos se rigen por las leyes de la República de Chile. Cualquier controversia
                            será sometida a los tribunales ordinarios de justicia de Santiago, Chile.
                        </p>
                    </section>

                    {/* 10. Modificaciones */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-900 mb-3">10. Modificaciones</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Nos reservamos el derecho de modificar estos términos. Las modificaciones serán
                            notificadas a los usuarios registrados con al menos 30 días de anticipación.
                            El uso continuado de la plataforma después de la notificación constituye
                            aceptación de los nuevos términos.
                        </p>
                    </section>

                    {/* Contacto */}
                    <section className="bg-primary-50/50 -mx-8 sm:-mx-10 px-8 sm:px-10 py-6 rounded-xl border border-primary-100">
                        <h2 className="text-xl font-bold text-slate-900 mb-3">Contacto</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Para consultas sobre estos términos:
                        </p>
                        <div className="mt-3 space-y-1">
                            <p className="text-sm text-slate-700">
                                📧 <a href="mailto:legal@elgueta.cl" className="text-primary-600 hover:underline">legal@elgueta.cl</a>
                            </p>
                            <p className="text-sm text-slate-700">
                                🏢 Elgueta Compliance & Legal — Santiago, Chile
                            </p>
                        </div>
                    </section>
                </div>

                {/* Link to Privacy */}
                <div className="mt-6 text-center">
                    <Link href="/privacidad" className="text-sm text-primary-600 hover:underline">
                        Ver Política de Privacidad →
                    </Link>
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
