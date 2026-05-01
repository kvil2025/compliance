import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export interface CertificateData {
    participantName: string;
    trainingTitle: string;
    trainingDate: Date;
    duration: number;
    instructor: string;
    category: string;
    certificateId: string;
}

/**
 * Generates a PDF certificate from an HTML element
 */
export async function generateCertificatePDF(
    element: HTMLElement,
    filename: string
): Promise<Blob> {
    try {
        // Convert HTML to canvas
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
        });

        // Create PDF
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4',
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);

        // Return as blob
        return pdf.output('blob');
    } catch (error) {
        console.error('Error generating certificate PDF:', error);
        throw error;
    }
}

/**
 * Downloads a certificate PDF
 */
export async function downloadCertificatePDF(
    element: HTMLElement,
    filename: string
): Promise<void> {
    try {
        const blob = await generateCertificatePDF(element, filename);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error downloading certificate:', error);
        throw error;
    }
}

/**
 * Generates a unique certificate ID
 */
export function generateCertificateId(
    trainingId: string,
    participantId: string
): string {
    // 🔒 ME-06: crypto.randomUUID() instead of predictable Date.now()
    const id = crypto.randomUUID().replace(/-/g, '').substring(0, 12);
    return `CERT-${id}`.toUpperCase();
}

/**
 * Formats a certificate filename
 */
export function formatCertificateFilename(
    participantName: string,
    trainingTitle: string
): string {
    const sanitizedName = participantName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, '_');
    const sanitizedTitle = trainingTitle
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, '_')
        .substring(0, 30);
    return `Certificado_${sanitizedName}_${sanitizedTitle}`;
}
