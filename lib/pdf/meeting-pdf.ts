import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Meeting, MeetingStatus, TaskStatus, Priority, ComplianceCategory } from '@/types';

export const generateMeetingPDF = (meeting: Meeting) => {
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
        doc.text('Bitácora de Reuniones', 15, 30);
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

    // Helper function to get status color
    const getStatusColor = (status: MeetingStatus): [number, number, number] => {
        switch (status) {
            case MeetingStatus.SCHEDULED:
                return warningColor;
            case MeetingStatus.COMPLETED:
                return successColor;
            case MeetingStatus.CANCELLED:
                return dangerColor;
            default:
                return grayColor;
        }
    };

    // Helper function to get status label
    const getStatusLabel = (status: MeetingStatus): string => {
        switch (status) {
            case MeetingStatus.SCHEDULED:
                return 'Programada';
            case MeetingStatus.COMPLETED:
                return 'Completada';
            case MeetingStatus.CANCELLED:
                return 'Cancelada';
            default:
                return 'Desconocido';
        }
    };

    // Helper function to get priority color
    const getPriorityColor = (priority: Priority): [number, number, number] => {
        switch (priority) {
            case Priority.HIGH:
                return dangerColor;
            case Priority.MEDIUM:
                return warningColor;
            case Priority.LOW:
                return successColor;
            default:
                return grayColor;
        }
    };

    // Helper function to get priority label
    const getPriorityLabel = (priority: Priority): string => {
        switch (priority) {
            case Priority.HIGH:
                return 'Alta';
            case Priority.MEDIUM:
                return 'Media';
            case Priority.LOW:
                return 'Baja';
            default:
                return 'Sin prioridad';
        }
    };

    // Helper function to get task status color
    const getTaskStatusColor = (status: TaskStatus): [number, number, number] => {
        switch (status) {
            case TaskStatus.COMPLETED:
                return successColor;
            case TaskStatus.IN_PROGRESS:
                return primaryColor;
            case TaskStatus.OVERDUE:
                return dangerColor;
            case TaskStatus.PENDING:
            default:
                return grayColor;
        }
    };

    // Helper function to get task status label
    const getTaskStatusLabel = (status: TaskStatus): string => {
        switch (status) {
            case TaskStatus.COMPLETED:
                return 'Completado';
            case TaskStatus.IN_PROGRESS:
                return 'En Progreso';
            case TaskStatus.OVERDUE:
                return 'Vencido';
            case TaskStatus.PENDING:
            default:
                return 'Pendiente';
        }
    };

    // Helper function to get category label
    const getCategoryLabel = (category: ComplianceCategory): string => {
        const labels = {
            [ComplianceCategory.PENAL]: 'Cumplimiento Penal',
            [ComplianceCategory.LABORAL]: 'Cumplimiento Laboral',
            [ComplianceCategory.MEDIOAMBIENTAL]: 'Cumplimiento Ambiental',
            [ComplianceCategory.SEGURIDAD]: 'Seguridad y Salud Ocupacional',
        };
        return labels[category] || 'Sin categoría';
    };

    // Page 1: Cover and Meeting Info
    addHeader();
    yPosition = 60;

    // Meeting Title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    const titleLines = doc.splitTextToSize(meeting.title, pageWidth - 30);
    doc.text(titleLines, 15, yPosition);
    yPosition += titleLines.length * 7 + 10;

    // Meeting Status Badge
    const statusColor = getStatusColor(meeting.status);
    doc.setFillColor(...statusColor);
    doc.roundedRect(15, yPosition, 40, 8, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(getStatusLabel(meeting.status), 17, yPosition + 5.5);
    yPosition += 15;

    // Meeting Details Box
    doc.setFillColor(240, 249, 255); // blue-50
    doc.roundedRect(15, yPosition, pageWidth - 30, 50, 3, 3, 'F');

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('Información de la Reunión', 20, yPosition + 10);

    const detailsY = yPosition + 20;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);

    doc.text(`Fecha: ${meeting.date.toLocaleDateString('es-CL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 20, detailsY);
    doc.text(`Hora: ${meeting.time} (${meeting.duration} minutos)`, 20, detailsY + 7);
    doc.text(`Ubicación: ${meeting.location}`, 20, detailsY + 14);
    doc.text(`Creada: ${meeting.createdAt.toLocaleDateString('es-CL')}`, 20, detailsY + 21);

    yPosition += 60;

    // Summary Statistics
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Resumen', 15, yPosition);
    yPosition += 10;

    const stats = [
        { label: 'Asistentes', value: meeting.attendees?.length || 0, color: primaryColor },
        { label: 'Temas Tratados', value: meeting.topics?.length || 0, color: [147, 51, 234] as [number, number, number] },
        { label: 'Acuerdos', value: meeting.agreements?.length || 0, color: successColor },
        { label: 'Compromisos', value: meeting.nextSteps?.length || 0, color: warningColor },
    ];

    const statBoxWidth = (pageWidth - 40) / 4;
    stats.forEach((stat, index) => {
        const x = 15 + (index * statBoxWidth);
        doc.setFillColor(...stat.color);
        doc.roundedRect(x, yPosition, statBoxWidth - 5, 20, 2, 2, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(stat.value.toString(), x + (statBoxWidth - 5) / 2, yPosition + 10, { align: 'center' });
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(stat.label, x + (statBoxWidth - 5) / 2, yPosition + 16, { align: 'center' });
    });

    yPosition += 30;

    addFooter(1);

    // Page 2: Attendees
    if (meeting.attendees && meeting.attendees.length > 0) {
        doc.addPage();
        addHeader();
        yPosition = 60;

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(`Asistentes (${meeting.attendees.length})`, 15, yPosition);
        yPosition += 10;

        autoTable(doc, {
            startY: yPosition,
            head: [['Nombre', 'Cargo/Rol', 'Email', 'Asistió']],
            body: meeting.attendees.map(attendee => [
                attendee.name,
                attendee.role || '-',
                attendee.email || '-',
                attendee.attended ? 'Sí' : 'No'
            ]),
            theme: 'grid',
            headStyles: {
                fillColor: primaryColor as any,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 10,
            },
            bodyStyles: {
                fontSize: 9,
                textColor: [0, 0, 0],
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252],
            },
            margin: { left: 15, right: 15 },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
        addFooter(2);
    }

    // Page 3: Topics
    if (meeting.topics && meeting.topics.length > 0) {
        doc.addPage();
        addHeader();
        yPosition = 60;

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(`Temas Tratados (${meeting.topics.length})`, 15, yPosition);
        yPosition += 10;

        meeting.topics.forEach((topic, index) => {
            if (yPosition > pageHeight - 40) {
                doc.addPage();
                addHeader();
                yPosition = 60;
            }

            // Topic number and title
            doc.setFillColor(240, 249, 255);
            doc.roundedRect(15, yPosition, pageWidth - 30, 10, 2, 2, 'F');
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...primaryColor);
            doc.text(`${index + 1}. ${topic.title}`, 20, yPosition + 7);
            yPosition += 15;

            // Category badge if exists
            if (topic.category) {
                doc.setFillColor(147, 51, 234); // purple
                doc.roundedRect(20, yPosition, 60, 6, 1, 1, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(8);
                doc.text(getCategoryLabel(topic.category), 22, yPosition + 4);
                yPosition += 10;
            }

            // Description
            if (topic.description) {
                doc.setFontSize(9);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(0, 0, 0);
                const descLines = doc.splitTextToSize(topic.description, pageWidth - 50);
                doc.text(descLines, 20, yPosition);
                yPosition += descLines.length * 5 + 10;
            } else {
                yPosition += 5;
            }
        });

        addFooter(3);
    }

    // Page 4: Agreements
    if (meeting.agreements && meeting.agreements.length > 0) {
        doc.addPage();
        addHeader();
        yPosition = 60;

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(`Acuerdos (${meeting.agreements.length})`, 15, yPosition);
        yPosition += 10;

        autoTable(doc, {
            startY: yPosition,
            head: [['#', 'Descripción', 'Prioridad']],
            body: meeting.agreements.map((agreement, index) => [
                (index + 1).toString(),
                agreement.description,
                getPriorityLabel(agreement.priority)
            ]),
            theme: 'grid',
            headStyles: {
                fillColor: primaryColor as any,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 10,
            },
            bodyStyles: {
                fontSize: 9,
                textColor: [0, 0, 0],
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252],
            },
            columnStyles: {
                0: { cellWidth: 10 },
                1: { cellWidth: 130 },
                2: { cellWidth: 30 },
            },
            margin: { left: 15, right: 15 },
            didParseCell: (data) => {
                if (data.section === 'body' && data.column.index === 2) {
                    const priority = meeting.agreements![data.row.index].priority;
                    const color = getPriorityColor(priority);
                    data.cell.styles.textColor = color;
                    data.cell.styles.fontStyle = 'bold';
                }
            },
        });

        addFooter(4);
    }

    // Page 5: Next Steps / Commitments
    if (meeting.nextSteps && meeting.nextSteps.length > 0) {
        doc.addPage();
        addHeader();
        yPosition = 60;

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(`Compromisos / Next Steps (${meeting.nextSteps.length})`, 15, yPosition);
        yPosition += 10;

        autoTable(doc, {
            startY: yPosition,
            head: [['#', 'Descripción', 'Responsable', 'Fecha Límite', 'Estado']],
            body: meeting.nextSteps.map((step, index) => [
                (index + 1).toString(),
                step.description,
                step.responsible,
                new Date(step.dueDate).toLocaleDateString('es-CL'),
                getTaskStatusLabel(step.status)
            ]),
            theme: 'grid',
            headStyles: {
                fillColor: primaryColor as any,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 10,
            },
            bodyStyles: {
                fontSize: 9,
                textColor: [0, 0, 0],
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252],
            },
            columnStyles: {
                0: { cellWidth: 10 },
                1: { cellWidth: 70 },
                2: { cellWidth: 40 },
                3: { cellWidth: 30 },
                4: { cellWidth: 30 },
            },
            margin: { left: 15, right: 15 },
            didParseCell: (data) => {
                if (data.section === 'body' && data.column.index === 4) {
                    const status = meeting.nextSteps![data.row.index].status;
                    const color = getTaskStatusColor(status);
                    data.cell.styles.textColor = color;
                    data.cell.styles.fontStyle = 'bold';
                }
            },
        });

        addFooter(5);
    }

    // Save the PDF
    const fileName = `Reunion_${meeting.title.replace(/[^a-z0-9]/gi, '_')}_${meeting.date.toLocaleDateString('es-CL').replace(/\//g, '-')}.pdf`;
    doc.save(fileName);
};
