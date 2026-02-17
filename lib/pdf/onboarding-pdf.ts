import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ComplianceCategory, ItemStatus, Priority } from '@/types';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '@/lib/onboarding-questions';

interface ChecklistItem {
    id: string;
    category: ComplianceCategory;
    question: string;
    description: string;
    priority: Priority;
    status: ItemStatus;
    notes: string;
}

interface ChecklistData {
    id: string;
    createdAt: Date;
    items: ChecklistItem[];
    totalItems: number;
    answeredItems: number;
    compliantItems: number;
    completionPercentage: number;
    complianceScore: number;
}

export const generateOnboardingPDF = (checklist: ChecklistData) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 20;

    // Colors
    const primaryColor: [number, number, number] = [37, 99, 235]; // blue-600
    const successColor: [number, number, number] = [34, 197, 94]; // green-600
    const warningColor: [number, number, number] = [234, 179, 8]; // yellow-600
    const dangerColor: [number, number, number] = [239, 68, 68]; // red-600
    const grayColor: [number, number, number] = [100, 116, 139]; // slate-500

    // Helper function to add page header
    const addHeader = () => {
        doc.setFillColor(...primaryColor);
        doc.rect(0, 0, pageWidth, 40, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('Compliance Pro', 15, 20);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('Reporte de Evaluación de Cumplimiento', 15, 30);
    };

    // Helper function to add page footer
    const addFooter = (pageNum: number) => {
        doc.setTextColor(...grayColor);
        doc.setFontSize(10);
        doc.text(
            `Página ${pageNum} - Generado el ${new Date().toLocaleDateString('es-CL')}`,
            pageWidth / 2,
            pageHeight - 10,
            { align: 'center' }
        );
    };

    // Page 1: Cover and Summary
    addHeader();
    yPosition = 60;

    // Evaluation Info
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Información de la Evaluación', 15, yPosition);
    yPosition += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha de Evaluación: ${checklist.createdAt.toLocaleDateString('es-CL')}`, 15, yPosition);
    yPosition += 7;
    doc.text(`ID de Evaluación: ${checklist.id}`, 15, yPosition);
    yPosition += 15;

    // Executive Summary Box
    doc.setFillColor(240, 249, 255); // blue-50
    doc.roundedRect(15, yPosition, pageWidth - 30, 60, 3, 3, 'F');

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('Resumen Ejecutivo', 20, yPosition + 10);

    // Metrics in a grid
    const metricsY = yPosition + 25;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...grayColor);

    // Row 1
    doc.text('Score General:', 20, metricsY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...primaryColor);
    doc.text(`${Math.round(checklist.complianceScore)}%`, 60, metricsY);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...grayColor);
    doc.text('Progreso:', 110, metricsY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...primaryColor);
    doc.text(`${Math.round(checklist.completionPercentage)}%`, 140, metricsY);

    // Row 2
    const metricsY2 = metricsY + 15;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...grayColor);
    doc.text('Cumplimiento:', 20, metricsY2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...successColor);
    doc.text(`${checklist.compliantItems} de ${checklist.answeredItems}`, 60, metricsY2);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...grayColor);
    doc.text('Respondidas:', 110, metricsY2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text(`${checklist.answeredItems} de ${checklist.totalItems}`, 140, metricsY2);

    yPosition += 75;

    // Category Scores
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Cumplimiento por Categoría', 15, yPosition);
    yPosition += 10;

    const categoryScores = Object.values(ComplianceCategory).map(category => {
        const categoryItems = checklist.items.filter(item => item.category === category);
        const answeredItems = categoryItems.filter(item => item.status !== ItemStatus.PENDING);
        const compliantItems = categoryItems.filter(item => item.status === ItemStatus.COMPLIANT);

        return {
            category: CATEGORY_LABELS[category],
            total: categoryItems.length,
            answered: answeredItems.length,
            compliant: compliantItems.length,
            score: answeredItems.length > 0 ? Math.round((compliantItems.length / answeredItems.length) * 100) : 0,
        };
    });

    autoTable(doc, {
        startY: yPosition,
        head: [['Categoría', 'Respondidas', 'Cumplidas', 'Score']],
        body: categoryScores.map(cat => [
            cat.category,
            `${cat.answered} / ${cat.total}`,
            cat.compliant.toString(),
            `${cat.score}%`
        ]),
        theme: 'grid',
        headStyles: { fillColor: primaryColor, fontSize: 10, fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 5 },
        columnStyles: {
            0: { cellWidth: 80 },
            1: { cellWidth: 35, halign: 'center' },
            2: { cellWidth: 30, halign: 'center' },
            3: { cellWidth: 30, halign: 'center' }
        }
    });

    addFooter(1);

    // Page 2: Identified Gaps
    const gaps = checklist.items.filter(
        item => item.status === ItemStatus.NON_COMPLIANT || item.status === ItemStatus.PARTIAL
    );

    if (gaps.length > 0) {
        doc.addPage();
        addHeader();
        yPosition = 60;

        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text(`Brechas Identificadas (${gaps.length})`, 15, yPosition);
        yPosition += 10;

        // Sort by priority
        const priorityOrder = { [Priority.HIGH]: 0, [Priority.MEDIUM]: 1, [Priority.LOW]: 2 };
        const sortedGaps = [...gaps].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

        sortedGaps.forEach((gap, index) => {
            if (yPosition > pageHeight - 60) {
                doc.addPage();
                addHeader();
                yPosition = 60;
            }

            // Gap box
            const boxHeight = gap.notes ? 45 : 35;
            doc.setFillColor(254, 242, 242); // red-50
            doc.roundedRect(15, yPosition, pageWidth - 30, boxHeight, 2, 2, 'F');

            // Status icon and question
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            const statusIcon = gap.status === ItemStatus.PARTIAL ? '⚠' : '✗';
            doc.text(`${statusIcon} ${gap.question}`, 20, yPosition + 8);

            // Priority and Status badges
            doc.setFontSize(8);
            doc.setFont('helvetica', 'bold');

            // Priority badge
            const priorityColor = gap.priority === Priority.HIGH ? dangerColor :
                gap.priority === Priority.MEDIUM ? warningColor : primaryColor;
            doc.setFillColor(...priorityColor);
            doc.roundedRect(20, yPosition + 12, 30, 5, 1, 1, 'F');
            doc.setTextColor(255, 255, 255);
            doc.text(`Prioridad ${PRIORITY_LABELS[gap.priority]}`, 22, yPosition + 15.5);

            // Status badge
            const statusColor = gap.status === ItemStatus.PARTIAL ? warningColor : dangerColor;
            doc.setFillColor(...statusColor);
            doc.roundedRect(55, yPosition + 12, 20, 5, 1, 1, 'F');
            doc.setTextColor(255, 255, 255);
            const statusText = gap.status === ItemStatus.PARTIAL ? 'Parcial' : 'No Cumple';
            doc.text(statusText, 57, yPosition + 15.5);

            // Description
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...grayColor);
            const descLines = doc.splitTextToSize(gap.description, pageWidth - 50);
            doc.text(descLines, 20, yPosition + 22);

            // Category
            doc.setFontSize(8);
            doc.setTextColor(...primaryColor);
            doc.text(CATEGORY_LABELS[gap.category], 20, yPosition + 30);

            // Notes if available
            if (gap.notes) {
                doc.setFontSize(9);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 0, 0);
                doc.text('Notas:', 20, yPosition + 36);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(...grayColor);
                const notesLines = doc.splitTextToSize(gap.notes, pageWidth - 50);
                doc.text(notesLines, 20, yPosition + 41);
            }

            yPosition += boxHeight + 5;
        });

        addFooter(2);
    }

    // Page 3+: Detailed Results by Category
    Object.values(ComplianceCategory).forEach((category, catIndex) => {
        const categoryItems = checklist.items.filter(item => item.category === category);

        if (categoryItems.length === 0) return;

        doc.addPage();
        addHeader();
        yPosition = 60;

        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text(CATEGORY_LABELS[category], 15, yPosition);
        yPosition += 10;

        categoryItems.forEach((item) => {
            if (yPosition > pageHeight - 50) {
                doc.addPage();
                addHeader();
                yPosition = 60;
            }

            // Item box
            const boxColor = item.status === ItemStatus.COMPLIANT ? [240, 253, 244] : // green-50
                item.status === ItemStatus.PARTIAL ? [254, 252, 232] : // yellow-50
                    item.status === ItemStatus.NON_COMPLIANT ? [254, 242, 242] : // red-50
                        [248, 250, 252]; // slate-50

            const boxHeight = item.notes ? 35 : 25;
            doc.setFillColor(boxColor[0], boxColor[1], boxColor[2]);
            doc.roundedRect(15, yPosition, pageWidth - 30, boxHeight, 2, 2, 'F');

            // Status icon
            const statusIcon = item.status === ItemStatus.COMPLIANT ? '✓' :
                item.status === ItemStatus.PARTIAL ? '⚠' :
                    item.status === ItemStatus.NON_COMPLIANT ? '✗' : '○';

            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text(`${statusIcon} ${item.question}`, 20, yPosition + 8);

            // Status badge
            doc.setFontSize(7);
            const statusColor = item.status === ItemStatus.COMPLIANT ? successColor :
                item.status === ItemStatus.PARTIAL ? warningColor :
                    item.status === ItemStatus.NON_COMPLIANT ? dangerColor : grayColor;
            doc.setFillColor(...statusColor);
            doc.roundedRect(20, yPosition + 11, 18, 4, 1, 1, 'F');
            doc.setTextColor(255, 255, 255);
            const statusText = item.status === ItemStatus.COMPLIANT ? 'Cumple' :
                item.status === ItemStatus.PARTIAL ? 'Parcial' :
                    item.status === ItemStatus.NON_COMPLIANT ? 'No Cumple' : 'Pendiente';
            doc.text(statusText, 21, yPosition + 14);

            // Description
            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...grayColor);
            const descLines = doc.splitTextToSize(item.description, pageWidth - 50);
            doc.text(descLines, 20, yPosition + 19);

            // Notes if available
            if (item.notes) {
                doc.setFontSize(8);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 0, 0);
                doc.text('Notas:', 20, yPosition + 26);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(...grayColor);
                const notesLines = doc.splitTextToSize(item.notes, pageWidth - 50);
                doc.text(notesLines, 20, yPosition + 30);
            }

            yPosition += boxHeight + 3;
        });

        addFooter(3 + catIndex);
    });

    // Save the PDF
    const fileName = `Evaluacion_Cumplimiento_${checklist.createdAt.toLocaleDateString('es-CL').replace(/\//g, '-')}.pdf`;
    doc.save(fileName);
};
