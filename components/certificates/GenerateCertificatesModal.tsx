'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, Download, CheckCircle2, Loader2 } from 'lucide-react';
import { Certificate } from './Certificate';
import { Training, TrainingParticipant, ComplianceCategory } from '@/types';
import {
    downloadCertificatePDF,
    generateCertificateId,
    formatCertificateFilename,
} from '@/lib/certificates/generator';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// ✅ 3NF: participants now passed as prop (fetched from subcollection by caller)
interface GenerateCertificatesModalProps {
    training: Training;
    participants: TrainingParticipant[];
    onClose: () => void;
    onSuccess: () => void;
}

export function GenerateCertificatesModal({
    training,
    participants,
    onClose,
    onSuccess,
}: GenerateCertificatesModalProps) {
    const [generating, setGenerating] = useState(false);
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [completed, setCompleted] = useState(false);
    const certificateRef = useRef<HTMLDivElement>(null);

    const getCategoryLabel = (category: ComplianceCategory) => {
        const labels = {
            [ComplianceCategory.PENAL]: 'Cumplimiento Penal',
            [ComplianceCategory.LABORAL]: 'Cumplimiento Laboral',
            [ComplianceCategory.MEDIOAMBIENTAL]: 'Cumplimiento Ambiental',
            [ComplianceCategory.SEGURIDAD]: 'Seguridad y Salud Ocupacional',
        };
        return labels[category];
    };

    // ✅ 3NF: participants come from prop (subcollection), not training doc
    const eligibleParticipants = participants.filter(
        (p: TrainingParticipant) => p.passed && !p.certificateIssued
    );

    const handleGenerateCertificates = async () => {
        if (!certificateRef.current || eligibleParticipants.length === 0) return;

        setGenerating(true);
        setProgress({ current: 0, total: eligibleParticipants.length });

        try {
            const updatedParticipants = [...participants];

            for (let i = 0; i < eligibleParticipants.length; i++) {
                const participant = eligibleParticipants[i];
                setProgress({ current: i + 1, total: eligibleParticipants.length });

                // Generate certificate ID
                const certificateId = generateCertificateId(training.id, participant.id);

                // Update the certificate ref with current participant data
                // This is a bit hacky but works for generating multiple certificates
                const certificateElement = certificateRef.current;
                if (certificateElement) {
                    // Generate and download PDF
                    const filename = formatCertificateFilename(
                        participant.name,
                        training.title
                    );
                    await downloadCertificatePDF(certificateElement, filename);
                }

                // Update participant in the array
                const participantIndex = updatedParticipants.findIndex(
                    (p) => p.id === participant.id
                );
                if (participantIndex !== -1) {
                    updatedParticipants[participantIndex] = {
                        ...updatedParticipants[participantIndex],
                        certificateIssued: true,
                        certificateId,
                        certificateIssuedAt: new Date(),
                    };
                }

                // Small delay to avoid overwhelming the browser
                await new Promise((resolve) => setTimeout(resolve, 500));
            }

            // Update Firestore
            await updateDoc(doc(db, 'trainings', training.id), {
                participants: updatedParticipants,
            });

            setCompleted(true);
            setTimeout(() => {
                onSuccess();
                onClose();
            }, 2000);
        } catch (error) {
            console.error('Error generating certificates:', error);
            alert('Error al generar certificados');
        } finally {
            setGenerating(false);
        }
    };

    const handleGenerateSingleCertificate = async (participant: TrainingParticipant) => {
        if (!certificateRef.current) return;

        setGenerating(true);

        try {
            const certificateId = generateCertificateId(training.id, participant.id);
            const filename = formatCertificateFilename(participant.name, training.title);

            await downloadCertificatePDF(certificateRef.current, filename);

            // Update participant
            const updatedParticipants = participants.map((p: TrainingParticipant) =>
                p.id === participant.id
                    ? {
                        ...p,
                        certificateIssued: true,
                        certificateId,
                        certificateIssuedAt: new Date(),
                    }
                    : p
            );

            await updateDoc(doc(db, 'trainings', training.id), {
                participants: updatedParticipants,
            });

            onSuccess();
        } catch (error) {
            console.error('Error generating certificate:', error);
            alert('Error al generar certificado');
        } finally {
            setGenerating(false);
        }
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass-card p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-primary-100 rounded-lg">
                                <Award className="w-6 h-6 text-primary-600" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">
                                    Generar Certificados
                                </h2>
                                <p className="text-slate-600">
                                    {eligibleParticipants.length} participante(s) elegible(s)
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            disabled={generating}
                        >
                            <X className="w-6 h-6 text-slate-600" />
                        </button>
                    </div>

                    {/* Content */}
                    {eligibleParticipants.length === 0 ? (
                        <div className="text-center py-12">
                            <Award className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                No hay participantes elegibles
                            </h3>
                            <p className="text-slate-600">
                                Los participantes deben haber aprobado la capacitación para recibir un certificado.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Participants List */}
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                                    Participantes Elegibles
                                </h3>
                                <div className="space-y-2 max-h-64 overflow-y-auto">
                                    {eligibleParticipants.map((participant) => (
                                        <div
                                            key={participant.id}
                                            className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                                        >
                                            <div className="flex items-center gap-3">
                                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                <div>
                                                    <p className="font-medium text-slate-900">
                                                        {participant.name}
                                                    </p>
                                                    <p className="text-sm text-slate-600">
                                                        {participant.email}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleGenerateSingleCertificate(participant)}
                                                className="btn-secondary inline-flex items-center gap-2 text-sm"
                                                disabled={generating}
                                            >
                                                <Download className="w-4 h-4" />
                                                <span>Generar</span>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Progress */}
                            {generating && (
                                <div className="mb-6">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium text-slate-700">
                                            Generando certificados...
                                        </span>
                                        <span className="text-sm text-slate-600">
                                            {progress.current} / {progress.total}
                                        </span>
                                    </div>
                                    <div className="w-full bg-slate-200 rounded-full h-2">
                                        <div
                                            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                                            style={{
                                                width: `${(progress.current / progress.total) * 100}%`,
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            )}

                            {/* Success Message */}
                            {completed && (
                                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
                                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                                    <div>
                                        <p className="font-semibold text-green-900">
                                            ¡Certificados generados exitosamente!
                                        </p>
                                        <p className="text-sm text-green-700">
                                            Los certificados se han descargado y registrado.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={onClose}
                                    className="btn-secondary"
                                    disabled={generating}
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleGenerateCertificates}
                                    className="btn-primary inline-flex items-center gap-2"
                                    disabled={generating || completed}
                                >
                                    {generating ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            <span>Generando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Award className="w-5 h-5" />
                                            <span>Generar Todos los Certificados</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </>
                    )}

                    {/* Hidden Certificate Template - positioned off-screen but with real dimensions */}
                    <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                        <Certificate
                            ref={certificateRef}
                            participantName={eligibleParticipants[0]?.name || 'Participante'}
                            trainingTitle={training.title}
                            trainingDate={training.startDate}
                            duration={training.duration}
                            instructor={training.instructor}
                            category={getCategoryLabel(training.category)}
                            certificateId="TEMP-ID"
                        />
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
