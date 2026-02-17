import React from 'react';

interface CertificateProps {
    participantName: string;
    trainingTitle: string;
    trainingDate: Date;
    duration: number;
    instructor: string;
    category: string;
    certificateId: string;
}

export const Certificate = React.forwardRef<HTMLDivElement, CertificateProps>(
    ({ participantName, trainingTitle, trainingDate, duration, instructor, category, certificateId }, ref) => {
        return (
            <div
                ref={ref}
                style={{
                    width: '1000px',
                    height: '707px',
                    backgroundColor: '#ffffff',
                    padding: '64px',
                    position: 'relative',
                    overflow: 'hidden',
                    fontFamily: 'Georgia, serif',
                }}
            >
                {/* Decorative Border */}
                <div style={{
                    position: 'absolute',
                    inset: '32px',
                    border: '20px double #1e40af',
                    borderRadius: '4px',
                }}></div>
                <div style={{
                    position: 'absolute',
                    inset: '48px',
                    border: '2px solid #93c5fd',
                }}></div>

                {/* Content */}
                <div style={{
                    position: 'relative',
                    zIndex: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    textAlign: 'center',
                }}>
                    {/* Header */}
                    <div style={{ marginBottom: '32px' }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            margin: '0 auto 16px',
                            backgroundColor: '#1e40af',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '40px',
                            color: '#ffffff',
                        }}>
                            🏆
                        </div>
                        <h1 style={{
                            fontSize: '48px',
                            fontWeight: 'bold',
                            color: '#1e3a8a',
                            marginBottom: '8px',
                            fontFamily: 'Georgia, serif',
                        }}>
                            Certificado de Cumplimiento
                        </h1>
                        <div style={{
                            width: '128px',
                            height: '4px',
                            backgroundColor: '#1e40af',
                            margin: '0 auto',
                        }}></div>
                    </div>

                    {/* Body */}
                    <div style={{ marginBottom: '32px', maxWidth: '672px' }}>
                        <p style={{
                            fontSize: '20px',
                            color: '#334155',
                            marginBottom: '24px',
                        }}>
                            Se certifica que
                        </p>
                        <h2 style={{
                            fontSize: '36px',
                            fontWeight: 'bold',
                            color: '#0f172a',
                            marginBottom: '24px',
                            borderBottom: '2px solid #1e40af',
                            paddingBottom: '8px',
                            display: 'inline-block',
                            paddingLeft: '32px',
                            paddingRight: '32px',
                        }}>
                            {participantName}
                        </h2>
                        <p style={{
                            fontSize: '20px',
                            color: '#334155',
                            marginBottom: '16px',
                        }}>
                            ha completado exitosamente la capacitación
                        </p>
                        <h3 style={{
                            fontSize: '24px',
                            fontWeight: '600',
                            color: '#1e40af',
                            marginBottom: '24px',
                        }}>
                            "{trainingTitle}"
                        </h3>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '32px',
                            color: '#475569',
                            marginBottom: '24px',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>✓</span>
                                <span>{trainingDate.toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                            </div>
                            <div style={{
                                width: '4px',
                                height: '4px',
                                backgroundColor: '#94a3b8',
                                borderRadius: '50%',
                            }}></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>✓</span>
                                <span>{duration} minutos</span>
                            </div>
                        </div>
                        <p style={{
                            fontSize: '14px',
                            color: '#475569',
                            marginBottom: '8px',
                        }}>
                            <span style={{ fontWeight: '600' }}>Categoría:</span> {category}
                        </p>
                        <p style={{
                            fontSize: '14px',
                            color: '#475569',
                        }}>
                            <span style={{ fontWeight: '600' }}>Instructor:</span> {instructor}
                        </p>
                    </div>

                    {/* Footer */}
                    <div style={{
                        marginTop: 'auto',
                        paddingTop: '32px',
                        borderTop: '1px solid #cbd5e1',
                        width: '100%',
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-end',
                        }}>
                            <div style={{ textAlign: 'left' }}>
                                <div style={{
                                    borderTop: '2px solid #0f172a',
                                    width: '192px',
                                    marginBottom: '8px',
                                }}></div>
                                <p style={{
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    color: '#0f172a',
                                }}>{instructor}</p>
                                <p style={{
                                    fontSize: '12px',
                                    color: '#475569',
                                }}>Instructor</p>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    justifyContent: 'center',
                                    marginBottom: '8px',
                                }}>
                                    <div style={{
                                        width: '32px',
                                        height: '32px',
                                        backgroundColor: '#1e40af',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '16px',
                                        color: '#ffffff',
                                    }}>
                                        🏆
                                    </div>
                                </div>
                                <p style={{
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                    color: '#1e3a8a',
                                }}>COMPLIANCE PRO</p>
                                <p style={{
                                    fontSize: '12px',
                                    color: '#475569',
                                }}>Sistema de Gestión de Cumplimiento</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{
                                    borderTop: '2px solid #0f172a',
                                    width: '192px',
                                    marginBottom: '8px',
                                }}></div>
                                <p style={{
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    color: '#0f172a',
                                }}>Dirección de Cumplimiento</p>
                                <p style={{
                                    fontSize: '12px',
                                    color: '#475569',
                                }}>Autoridad Certificadora</p>
                            </div>
                        </div>
                        <div style={{ textAlign: 'center', marginTop: '24px' }}>
                            <p style={{
                                fontSize: '12px',
                                color: '#64748b',
                            }}>
                                Certificado ID: {certificateId} | Emitido: {new Date().toLocaleDateString('es-CL')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
);

Certificate.displayName = 'Certificate';
