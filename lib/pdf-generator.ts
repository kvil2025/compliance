// ═══════════════════════════════════════════════════════════════
// PDF GENERATOR SERVICE
// Genera reportes PDF profesionales para Compliance Pro
// Usa jsPDF + jspdf-autotable
// ═══════════════════════════════════════════════════════════════

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ─── Types ─────────────────────────────────────────────────────

export interface PDFReportData {
    companyName: string;
    companyRut?: string;
    reportType: 'monthly' | 'quarterly' | 'annual';
    period: string;
    complianceScore: number;
    sections: {
        compliance: boolean;
        meetings: boolean;
        tasks: boolean;
        trainings: boolean;
        risks: boolean;
    };
    data: {
        stats: {
            totalMeetings: number;
            completedMeetings: number;
            scheduledMeetings: number;
            totalTasks: number;
            pendingTasks: number;
            inProgressTasks: number;
            overdueTasks: number;
            completedTasks: number;
            activeTrainings: number;
            completedTrainings: number;
            criticalRisks: number;
            highRisks: number;
        };
        complianceByCategory: Array<{
            category: string;
            score: number;
            color: string;
            icon: string;
        }>;
        complianceHistory: Array<{
            month: string;
            penal: number;
            laboral: number;
            ambiental: number;
            seguridad: number;
            total: number;
        }>;
        tasks: Array<{
            description: string;
            responsible: string;
            dueDate: Date;
            status: string;
            priority: string;
            category: string;
        }>;
        trainings: Array<{
            title: string;
            category: string;
            totalParticipants: number;
            completedParticipants: number;
            dueDate: Date;
            status: string;
        }>;
        risks: Array<{
            area: string;
            description: string;
            level: string;
            category: string;
            daysOpen: number;
        }>;
        meetings: Array<{
            title: string;
            date: Date;
            attendeesCount: number;
            topicsCount: number;
            agreementsCount: number;
            status: string;
        }>;
    };
}

// ─── Color Palette ─────────────────────────────────────────────

const COLORS = {
    primary: [30, 58, 138] as [number, number, number],     // Navy blue
    primaryLight: [59, 130, 246] as [number, number, number], // Blue
    accent: [168, 85, 247] as [number, number, number],      // Purple
    success: [16, 185, 129] as [number, number, number],     // Green
    warning: [245, 158, 11] as [number, number, number],     // Amber
    danger: [239, 68, 68] as [number, number, number],       // Red
    dark: [15, 23, 42] as [number, number, number],          // Slate 900
    medium: [71, 85, 105] as [number, number, number],       // Slate 600
    light: [148, 163, 184] as [number, number, number],      // Slate 400
    bg: [248, 250, 252] as [number, number, number],         // Slate 50
    white: [255, 255, 255] as [number, number, number],
    divider: [226, 232, 240] as [number, number, number],    // Slate 200
};

// ─── Helpers ───────────────────────────────────────────────────

const typeLabels: Record<string, string> = {
    monthly: 'Mensual',
    quarterly: 'Trimestral',
    annual: 'Anual',
};

const statusLabels: Record<string, string> = {
    pending: 'Pendiente',
    in_progress: 'En Progreso',
    completed: 'Completada',
    overdue: 'Vencida',
    active: 'Activo',
    scheduled: 'Programado',
};

const priorityLabels: Record<string, string> = {
    high: 'Alta',
    medium: 'Media',
    low: 'Baja',
    critical: 'Crítica',
};

const riskLevelLabels: Record<string, string> = {
    critical: 'CRÍTICO',
    high: 'ALTO',
    medium: 'MEDIO',
    low: 'BAJO',
};

const formatDate = (date: Date) =>
    date.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });

/**
 * ME-11: Sanitización de texto para PDF
 *
 * jsPDF no maneja:
 *   - Caracteres de control (\n, \r, \t → rompen layout)
 *   - Emojis fuera del BMP (crash en algunos backends)
 *   - Strings demasiado largas sin word-wrap explícito
 *   - null / undefined → TypeError en doc.text()
 *
 * Esta función normaliza cualquier valor de usuario antes de
 * pasarlo a doc.text() o a celdas de autoTable.
 *
 * @param value  Valor de usuario (cualquier tipo)
 * @param maxLen Largo máximo antes de truncar (default 120)
 */
export function sanitizePdfText(value: unknown, maxLen = 120): string {
    if (value === null || value === undefined) return '—';

    let str = String(value);

    // 1. Eliminar caracteres de control (\n, \r, \t, etc.)
    str = str.replace(/[\x00-\x1F\x7F]/g, ' ');

    // 2. Colapsar múltiples espacios en uno
    str = str.replace(/\s{2,}/g, ' ').trim();

    // 3. Eliminar emojis fuera del BMP (surrogate pairs: U+10000 – U+10FFFF)
    //    Estos pueden crashear fonts de jsPDF que no tienen CMAP extendido
    // eslint-disable-next-line no-control-regex
    str = str.replace(/[\u{10000}-\u{10FFFF}]/gu, '');

    // 4. Truncar si supera maxLen
    if (str.length > maxLen) {
        str = str.slice(0, maxLen - 1) + '…';
    }

    // 5. Si quedó vacío, retornar placeholder
    return str.trim() || '—';
}

// ─── PDF Generation ────────────────────────────────────────────

export function generateComplianceReport(reportData: PDFReportData): jsPDF {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentW = pageW - margin * 2;
    let y = 0;

    // ═══════════════════════════════════════════════════════
    // PAGE 1: COVER
    // ═══════════════════════════════════════════════════════

    // Full-page gradient background
    doc.setFillColor(...COLORS.primary);
    doc.rect(0, 0, pageW, pageH, 'F');

    // Darker bottom section
    doc.setFillColor(15, 23, 60);
    doc.rect(0, pageH * 0.6, pageW, pageH * 0.4, 'F');

    // Decorative elements
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.3);
    doc.setGState(doc.GState({ opacity: 0.1 }));
    doc.line(margin, 60, pageW - margin, 60);
    doc.line(margin, pageH - 60, pageW - margin, pageH - 60);
    doc.setGState(doc.GState({ opacity: 1 }));

    // Company Logo area (shield icon text)
    doc.setFontSize(32);
    doc.setTextColor(255, 255, 255);
    doc.text('⛨', pageW / 2, 50, { align: 'center' });

    // Title block
    doc.setFontSize(11);
    doc.setTextColor(147, 197, 253); // Light blue
    doc.setFont('helvetica', 'normal');
    doc.text(`COMPLIANCE PRO — ÁVILA ELGUETA CONSULTORES`, pageW / 2, 80, { align: 'center' });

    doc.setFontSize(28);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORME DE', pageW / 2, 110, { align: 'center' });
    doc.text('CUMPLIMIENTO', pageW / 2, 125, { align: 'center' });
    doc.text(typeLabels[reportData.reportType].toUpperCase(), pageW / 2, 140, { align: 'center' });

    // Period
    doc.setFontSize(16);
    doc.setTextColor(147, 197, 253);
    doc.setFont('helvetica', 'normal');
    doc.text(sanitizePdfText(reportData.period, 40), pageW / 2, 160, { align: 'center' });

    // Company name
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text(sanitizePdfText(reportData.companyName, 60), pageW / 2, 195, { align: 'center' });

    if (reportData.companyRut) {
        doc.setFontSize(11);
        doc.setTextColor(147, 197, 253);
        doc.setFont('helvetica', 'normal');
        doc.text(`RUT: ${sanitizePdfText(reportData.companyRut, 20)}`, pageW / 2, 208, { align: 'center' });
    }

    // Score circle
    const circleY = 245;
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(2);
    doc.circle(pageW / 2, circleY, 22);

    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text(`${reportData.complianceScore}%`, pageW / 2, circleY + 3, { align: 'center' });

    doc.setFontSize(9);
    doc.setTextColor(147, 197, 253);
    doc.setFont('helvetica', 'normal');
    doc.text('SCORE DE CUMPLIMIENTO', pageW / 2, circleY + 30, { align: 'center' });

    // Footer
    const now = new Date();
    doc.setFontSize(8);
    doc.setTextColor(100, 130, 200);
    doc.text('Documento Confidencial', pageW / 2, pageH - 25, { align: 'center' });
    doc.text(
        `Generado: ${now.toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })} a las ${now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}`,
        pageW / 2, pageH - 18, { align: 'center' }
    );

    // ═══════════════════════════════════════════════════════
    // CONTENT PAGES
    // ═══════════════════════════════════════════════════════

    const addPageHeader = (title: string) => {
        doc.addPage();
        y = margin;

        // Header bar
        doc.setFillColor(...COLORS.primary);
        doc.rect(0, 0, pageW, 14, 'F');
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'normal');
        doc.text(`Compliance Pro — ${reportData.companyName}`, margin, 9);
        doc.text(reportData.period, pageW - margin, 9, { align: 'right' });

        y = 26;
        doc.setFontSize(16);
        doc.setTextColor(...COLORS.dark);
        doc.setFont('helvetica', 'bold');
        doc.text(title, margin, y);
        y += 4;

        // Divider
        doc.setDrawColor(...COLORS.primaryLight);
        doc.setLineWidth(0.8);
        doc.line(margin, y, margin + 40, y);
        y += 10;

        return y;
    };

    const addFooter = (pageNum: number) => {
        doc.setFontSize(7);
        doc.setTextColor(...COLORS.light);
        doc.setFont('helvetica', 'normal');
        doc.text(`Página ${pageNum}`, pageW / 2, pageH - 10, { align: 'center' });
        doc.text('Compliance Pro — Ávila Elgueta Consultores', margin, pageH - 10);
    };

    const checkPageBreak = (neededSpace: number, pageNum: number) => {
        if (y + neededSpace > pageH - 20) {
            addFooter(pageNum);
            doc.addPage();
            y = 22;
            // Mini header
            doc.setFillColor(...COLORS.primary);
            doc.rect(0, 0, pageW, 14, 'F');
            doc.setFontSize(7);
            doc.setTextColor(255, 255, 255);
            doc.text(`Compliance Pro — ${reportData.companyName}`, margin, 9);
            doc.text(reportData.period, pageW - margin, 9, { align: 'right' });
            return pageNum + 1;
        }
        return pageNum;
    };

    let pageNum = 2;

    // ═══════════════════════════════════════════════════════
    // RESUMEN EJECUTIVO
    // ═══════════════════════════════════════════════════════

    y = addPageHeader('1. Resumen Ejecutivo');

    // Summary text
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.medium);
    doc.setFont('helvetica', 'normal');
    const companyNameSafe = sanitizePdfText(reportData.companyName, 60);
    const summaryText = `Durante el período ${sanitizePdfText(reportData.period, 40)}, ${companyNameSafe} alcanzó un score de cumplimiento general del ${reportData.complianceScore}%, lo que representa un incremento de +5 puntos porcentuales respecto al período anterior. Se registraron ${reportData.data.stats.totalMeetings} reuniones de comité, de las cuales ${reportData.data.stats.completedMeetings} fueron completadas satisfactoriamente. Existen ${reportData.data.stats.overdueTasks} tareas vencidas que requieren atención inmediata y ${reportData.data.stats.criticalRisks} alertas críticas activas que deben abordarse con urgencia.`;
    const summaryLines = doc.splitTextToSize(summaryText, contentW);
    doc.text(summaryLines, margin, y);
    y += summaryLines.length * 5 + 10;

    // KPI Cards
    const kpiData = [
        { label: 'Score General', value: `${reportData.complianceScore}%`, color: COLORS.primaryLight },
        { label: 'Reuniones', value: `${reportData.data.stats.completedMeetings}/${reportData.data.stats.totalMeetings}`, color: COLORS.success },
        { label: 'Tareas Vencidas', value: `${reportData.data.stats.overdueTasks}`, color: COLORS.danger },
        { label: 'Alertas Críticas', value: `${reportData.data.stats.criticalRisks}`, color: COLORS.warning },
    ];

    const cardW = (contentW - 15) / 4;
    kpiData.forEach((kpi, i) => {
        const x = margin + i * (cardW + 5);

        // Card bg
        doc.setFillColor(...COLORS.bg);
        doc.roundedRect(x, y, cardW, 28, 3, 3, 'F');

        // Color accent bar
        doc.setFillColor(...kpi.color);
        doc.roundedRect(x, y, cardW, 3, 3, 3, 'F');
        doc.setFillColor(...COLORS.bg);
        doc.rect(x, y + 2, cardW, 2, 'F');

        // Value
        doc.setFontSize(18);
        doc.setTextColor(...COLORS.dark);
        doc.setFont('helvetica', 'bold');
        doc.text(kpi.value, x + cardW / 2, y + 16, { align: 'center' });

        // Label
        doc.setFontSize(7);
        doc.setTextColor(...COLORS.light);
        doc.setFont('helvetica', 'normal');
        doc.text(kpi.label, x + cardW / 2, y + 24, { align: 'center' });
    });
    y += 40;

    // Additional stats table
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.dark);
    doc.setFont('helvetica', 'bold');
    doc.text('Resumen de Indicadores', margin, y);
    y += 6;

    autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [['Indicador', 'Cantidad', 'Estado']],
        body: [
            ['Reuniones Realizadas', String(reportData.data.stats.completedMeetings), 'Completadas'],
            ['Reuniones Programadas', String(reportData.data.stats.scheduledMeetings), 'Pendientes'],
            ['Tareas Totales', String(reportData.data.stats.totalTasks), '-'],
            ['Tareas Completadas', String(reportData.data.stats.completedTasks), 'OK'],
            ['Tareas en Progreso', String(reportData.data.stats.inProgressTasks), 'En curso'],
            ['Tareas Vencidas', String(reportData.data.stats.overdueTasks), '⚠ Atención'],
            ['Capacitaciones Activas', String(reportData.data.stats.activeTrainings), 'En curso'],
            ['Capacitaciones Completadas', String(reportData.data.stats.completedTrainings), 'OK'],
            ['Alertas Críticas', String(reportData.data.stats.criticalRisks), '🔴 Urgente'],
            ['Alertas Altas', String(reportData.data.stats.highRisks), '🟠 Importante'],
        ],
        headStyles: {
            fillColor: COLORS.primary,
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            fontSize: 8,
        },
        bodyStyles: {
            fontSize: 8,
            textColor: COLORS.medium,
        },
        alternateRowStyles: {
            fillColor: [248, 250, 252],
        },
        styles: {
            cellPadding: 3,
            lineColor: COLORS.divider,
            lineWidth: 0.1,
        },
    });

    addFooter(pageNum);
    pageNum++;

    // ═══════════════════════════════════════════════════════
    // COMPLIANCE SCORE POR CATEGORÍA
    // ═══════════════════════════════════════════════════════

    if (reportData.sections.compliance) {
        y = addPageHeader('2. Score de Cumplimiento por Categoría');

        // Category cards
        const catCardW = (contentW - 15) / 4;
        reportData.data.complianceByCategory.forEach((cat, i) => {
            const x = margin + i * (catCardW + 5);

            doc.setFillColor(...COLORS.bg);
            doc.roundedRect(x, y, catCardW, 32, 3, 3, 'F');

            // Score
            doc.setFontSize(22);
            doc.setTextColor(...COLORS.dark);
            doc.setFont('helvetica', 'bold');
            doc.text(`${cat.score}%`, x + catCardW / 2, y + 16, { align: 'center' });

            // Label
            doc.setFontSize(8);
            doc.setTextColor(...COLORS.light);
            doc.setFont('helvetica', 'normal');
            doc.text(cat.category, x + catCardW / 2, y + 26, { align: 'center' });

            // Progress bar
            const barX = x + 4;
            const barW = catCardW - 8;
            doc.setFillColor(...COLORS.divider);
            doc.roundedRect(barX, y + 28, barW, 2, 1, 1, 'F');

            // Parse hex color
            const hexToRgb = (hex: string): [number, number, number] => {
                const r = parseInt(hex.slice(1, 3), 16);
                const g = parseInt(hex.slice(3, 5), 16);
                const b = parseInt(hex.slice(5, 7), 16);
                return [r, g, b];
            };
            doc.setFillColor(...hexToRgb(cat.color));
            doc.roundedRect(barX, y + 28, barW * (cat.score / 100), 2, 1, 1, 'F');
        });
        y += 45;

        // Historical trend table
        doc.setFontSize(11);
        doc.setTextColor(...COLORS.dark);
        doc.setFont('helvetica', 'bold');
        doc.text('Evolución Histórica del Cumplimiento', margin, y);
        y += 6;

        autoTable(doc, {
            startY: y,
            margin: { left: margin, right: margin },
            head: [['Mes', 'Penal', 'Laboral', 'Ambiental', 'Seguridad', 'Total']],
            body: reportData.data.complianceHistory.map(h => [
                h.month,
                `${h.penal}%`,
                `${h.laboral}%`,
                `${h.ambiental}%`,
                `${h.seguridad}%`,
                `${h.total}%`,
            ]),
            headStyles: {
                fillColor: COLORS.primary,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 8,
            },
            bodyStyles: {
                fontSize: 8,
                textColor: COLORS.medium,
                halign: 'center',
            },
            columnStyles: {
                0: { halign: 'left', fontStyle: 'bold' },
            },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            styles: { cellPadding: 3, lineColor: COLORS.divider, lineWidth: 0.1 },
        });

        // Trend summary
        y = (doc as any).lastAutoTable.finalY + 10;
        doc.setFillColor(239, 246, 255); // Blue 50
        doc.roundedRect(margin, y, contentW, 20, 3, 3, 'F');

        doc.setFontSize(8);
        doc.setTextColor(...COLORS.primaryLight);
        doc.setFont('helvetica', 'bold');
        doc.text('📈 TENDENCIA', margin + 6, y + 7);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...COLORS.medium);
        doc.text(
            `El score general ha incrementado de ${reportData.data.complianceHistory[0]?.total ?? 0}% a ${reportData.data.complianceHistory[reportData.data.complianceHistory.length - 1]?.total ?? 0}% en los últimos ${reportData.data.complianceHistory.length} meses, mostrando una tendencia positiva sostenida.`,
            margin + 6, y + 14,
            { maxWidth: contentW - 12 }
        );

        addFooter(pageNum);
        pageNum++;
    }

    // ═══════════════════════════════════════════════════════
    // REUNIONES
    // ═══════════════════════════════════════════════════════

    if (reportData.sections.meetings) {
        y = addPageHeader('3. Reuniones del Período');

        // Stats summary
        const meetingStats = [
            { label: 'Total', value: reportData.data.stats.totalMeetings, color: COLORS.primaryLight },
            { label: 'Completadas', value: reportData.data.stats.completedMeetings, color: COLORS.success },
            { label: 'Programadas', value: reportData.data.stats.scheduledMeetings, color: COLORS.warning },
        ];

        const mCardW = (contentW - 10) / 3;
        meetingStats.forEach((ms, i) => {
            const x = margin + i * (mCardW + 5);
            doc.setFillColor(...COLORS.bg);
            doc.roundedRect(x, y, mCardW, 24, 3, 3, 'F');

            doc.setFontSize(18);
            doc.setTextColor(...COLORS.dark);
            doc.setFont('helvetica', 'bold');
            doc.text(String(ms.value), x + mCardW / 2, y + 13, { align: 'center' });

            doc.setFontSize(7);
            doc.setTextColor(...ms.color);
            doc.setFont('helvetica', 'normal');
            doc.text(ms.label, x + mCardW / 2, y + 20, { align: 'center' });
        });
        y += 35;

        // Meeting details table
        autoTable(doc, {
            startY: y,
            margin: { left: margin, right: margin },
            head: [['Reunión', 'Fecha', 'Asistentes', 'Temas', 'Acuerdos', 'Estado']],
            body: reportData.data.meetings.map(m => [
                sanitizePdfText(m.title, 55),
                formatDate(m.date),
                String(m.attendeesCount),
                String(m.topicsCount),
                String(m.agreementsCount),
                statusLabels[m.status] || sanitizePdfText(m.status, 20),
            ]),
            headStyles: {
                fillColor: COLORS.primary,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 7,
            },
            bodyStyles: { fontSize: 7, textColor: COLORS.medium },
            columnStyles: {
                0: { cellWidth: 60 },
                2: { halign: 'center' },
                3: { halign: 'center' },
                4: { halign: 'center' },
            },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            styles: { cellPadding: 3, lineColor: COLORS.divider, lineWidth: 0.1 },
        });

        addFooter(pageNum);
        pageNum++;
    }

    // ═══════════════════════════════════════════════════════
    // COMPROMISOS Y TAREAS
    // ═══════════════════════════════════════════════════════

    if (reportData.sections.tasks) {
        y = addPageHeader('4. Estado de Compromisos');

        // Task breakdown
        const taskStats = [
            { label: 'Total', value: reportData.data.stats.totalTasks, color: COLORS.medium },
            { label: 'Completadas', value: reportData.data.stats.completedTasks, color: COLORS.success },
            { label: 'En Progreso', value: reportData.data.stats.inProgressTasks, color: COLORS.primaryLight },
            { label: 'Vencidas', value: reportData.data.stats.overdueTasks, color: COLORS.danger },
        ];

        const tCardW = (contentW - 15) / 4;
        taskStats.forEach((ts, i) => {
            const x = margin + i * (tCardW + 5);
            doc.setFillColor(...COLORS.bg);
            doc.roundedRect(x, y, tCardW, 24, 3, 3, 'F');

            doc.setFontSize(18);
            doc.setTextColor(...COLORS.dark);
            doc.setFont('helvetica', 'bold');
            doc.text(String(ts.value), x + tCardW / 2, y + 13, { align: 'center' });

            doc.setFontSize(7);
            doc.setTextColor(...ts.color);
            doc.setFont('helvetica', 'normal');
            doc.text(ts.label, x + tCardW / 2, y + 20, { align: 'center' });
        });
        y += 35;

        // Tasks detail table
        autoTable(doc, {
            startY: y,
            margin: { left: margin, right: margin },
            head: [['Compromiso', 'Responsable', 'Vencimiento', 'Prioridad', 'Categoría', 'Estado']],
            body: reportData.data.tasks.map(t => [
                sanitizePdfText(t.description, 50),
                sanitizePdfText(t.responsible, 30),
                formatDate(t.dueDate),
                priorityLabels[t.priority] || sanitizePdfText(t.priority, 15),
                sanitizePdfText(t.category, 20),
                statusLabels[t.status] || sanitizePdfText(t.status, 20),
            ]),
            headStyles: {
                fillColor: COLORS.primary,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 7,
            },
            bodyStyles: { fontSize: 7, textColor: COLORS.medium },
            columnStyles: {
                0: { cellWidth: 50 },
            },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            styles: { cellPadding: 2.5, lineColor: COLORS.divider, lineWidth: 0.1 },
            didParseCell: (data: any) => {
                if (data.column.index === 5) {
                    const val = data.cell.raw?.toString().toLowerCase() || '';
                    if (val === 'vencida') {
                        data.cell.styles.textColor = COLORS.danger;
                        data.cell.styles.fontStyle = 'bold';
                    } else if (val === 'completada') {
                        data.cell.styles.textColor = COLORS.success;
                    }
                }
                if (data.column.index === 3) {
                    const val = data.cell.raw?.toString().toLowerCase() || '';
                    if (val === 'alta' || val === 'crítica') {
                        data.cell.styles.textColor = COLORS.danger;
                        data.cell.styles.fontStyle = 'bold';
                    }
                }
            },
        });

        addFooter(pageNum);
        pageNum++;
    }

    // ═══════════════════════════════════════════════════════
    // CAPACITACIONES
    // ═══════════════════════════════════════════════════════

    if (reportData.sections.trainings) {
        y = addPageHeader('5. Capacitaciones');

        doc.setFontSize(10);
        doc.setTextColor(...COLORS.medium);
        doc.setFont('helvetica', 'normal');
        doc.text(
            `Se registran ${reportData.data.trainings.length} capacitaciones en el período, de las cuales ${reportData.data.stats.activeTrainings} se encuentran activas y ${reportData.data.stats.completedTrainings} fueron completadas.`,
            margin, y, { maxWidth: contentW }
        );
        y += 14;

        autoTable(doc, {
            startY: y,
            margin: { left: margin, right: margin },
            head: [['Capacitación', 'Categoría', 'Participantes', 'Completaron', 'Avance', 'Vencimiento', 'Estado']],
            body: reportData.data.trainings.map(t => {
                const pax = t.totalParticipants > 0 ? t.totalParticipants : 1; // evitar NaN
                const progress = Math.round((t.completedParticipants / pax) * 100);
                return [
                    sanitizePdfText(t.title, 40),
                    sanitizePdfText(t.category, 20),
                    String(t.totalParticipants),
                    String(t.completedParticipants),
                    `${progress}%`,
                    formatDate(t.dueDate),
                    statusLabels[t.status] || sanitizePdfText(t.status, 20),
                ];
            }),
            headStyles: {
                fillColor: COLORS.primary,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 7,
            },
            bodyStyles: { fontSize: 7, textColor: COLORS.medium },
            columnStyles: {
                0: { cellWidth: 45 },
                2: { halign: 'center' },
                3: { halign: 'center' },
                4: { halign: 'center' },
            },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            styles: { cellPadding: 2.5, lineColor: COLORS.divider, lineWidth: 0.1 },
            didParseCell: (data: any) => {
                if (data.column.index === 4 && data.section === 'body') {
                    const pct = parseInt(data.cell.raw?.toString() || '0');
                    if (pct >= 80) data.cell.styles.textColor = COLORS.success;
                    else if (pct >= 50) data.cell.styles.textColor = COLORS.primaryLight;
                    else data.cell.styles.textColor = COLORS.warning;
                    data.cell.styles.fontStyle = 'bold';
                }
            },
        });

        addFooter(pageNum);
        pageNum++;
    }

    // ═══════════════════════════════════════════════════════
    // ALERTAS Y RIESGOS
    // ═══════════════════════════════════════════════════════

    if (reportData.sections.risks) {
        y = addPageHeader('6. Alertas y Riesgos Activos');

        // Risk summary boxes
        const criticalCount = reportData.data.risks.filter(r => r.level === 'critical').length;
        const highCount = reportData.data.risks.filter(r => r.level === 'high').length;
        const mediumCount = reportData.data.risks.filter(r => r.level === 'medium').length;
        const lowCount = reportData.data.risks.filter(r => r.level === 'low').length;

        const riskLevels = [
            { label: 'Crítico', value: criticalCount, color: COLORS.danger },
            { label: 'Alto', value: highCount, color: COLORS.warning },
            { label: 'Medio', value: mediumCount, color: [251, 191, 36] as [number, number, number] },
            { label: 'Bajo', value: lowCount, color: COLORS.success },
        ];

        const rCardW = (contentW - 15) / 4;
        riskLevels.forEach((rl, i) => {
            const x = margin + i * (rCardW + 5);
            doc.setFillColor(...COLORS.bg);
            doc.roundedRect(x, y, rCardW, 24, 3, 3, 'F');
            doc.setFillColor(...rl.color);
            doc.roundedRect(x, y, rCardW, 3, 3, 3, 'F');
            doc.setFillColor(...COLORS.bg);
            doc.rect(x, y + 2, rCardW, 2, 'F');

            doc.setFontSize(18);
            doc.setTextColor(...COLORS.dark);
            doc.setFont('helvetica', 'bold');
            doc.text(String(rl.value), x + rCardW / 2, y + 14, { align: 'center' });

            doc.setFontSize(7);
            doc.setTextColor(...rl.color);
            doc.setFont('helvetica', 'normal');
            doc.text(rl.label, x + rCardW / 2, y + 21, { align: 'center' });
        });
        y += 35;

        // Risk details table
        autoTable(doc, {
            startY: y,
            margin: { left: margin, right: margin },
            head: [['Área', 'Descripción', 'Nivel', 'Categoría', 'Días Abierto']],
            body: reportData.data.risks.map(r => [
                sanitizePdfText(r.area, 25),
                sanitizePdfText(r.description, 70),
                riskLevelLabels[r.level] || sanitizePdfText(r.level, 15),
                sanitizePdfText(r.category, 20),
                `${r.daysOpen} días`,
            ]),
            headStyles: {
                fillColor: COLORS.primary,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 7,
            },
            bodyStyles: { fontSize: 7, textColor: COLORS.medium },
            columnStyles: {
                1: { cellWidth: 60 },
                4: { halign: 'center' },
            },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            styles: { cellPadding: 3, lineColor: COLORS.divider, lineWidth: 0.1 },
            didParseCell: (data: any) => {
                if (data.column.index === 2 && data.section === 'body') {
                    const val = data.cell.raw?.toString().toUpperCase() || '';
                    if (val === 'CRÍTICO') {
                        data.cell.styles.textColor = COLORS.danger;
                        data.cell.styles.fontStyle = 'bold';
                    } else if (val === 'ALTO') {
                        data.cell.styles.textColor = COLORS.warning;
                        data.cell.styles.fontStyle = 'bold';
                    }
                }
            },
        });

        // Recommendations box
        y = (doc as any).lastAutoTable.finalY + 10;
        pageNum = checkPageBreak(35, pageNum);

        doc.setFillColor(254, 242, 242); // Red 50
        doc.roundedRect(margin, y, contentW, 30, 3, 3, 'F');

        doc.setFontSize(9);
        doc.setTextColor(...COLORS.danger);
        doc.setFont('helvetica', 'bold');
        doc.text('⚠ Recomendaciones Prioritarias', margin + 6, y + 8);

        doc.setFontSize(8);
        doc.setTextColor(...COLORS.medium);
        doc.setFont('helvetica', 'normal');

        const recs = [
            '• Implementar canal de denuncias anónimo digital antes del próximo período.',
            '• Completar informe de incidente ambiental y enviar a autoridad competente.',
            '• Acelerar capacitación obligatoria Ley Karin para los 56 empleados pendientes.',
        ];
        recs.forEach((rec, i) => {
            doc.text(rec, margin + 6, y + 15 + i * 5, { maxWidth: contentW - 12 });
        });

        addFooter(pageNum);
        pageNum++;
    }

    // ═══════════════════════════════════════════════════════
    // ÚLTIMA PÁGINA: FIRMAS
    // ═══════════════════════════════════════════════════════

    y = addPageHeader('Firmas y Aprobaciones');

    doc.setFontSize(10);
    doc.setTextColor(...COLORS.medium);
    doc.setFont('helvetica', 'normal');
    doc.text(
        'Este informe ha sido preparado por el equipo de Compliance Pro y revisado por los responsables indicados a continuación.',
        margin, y, { maxWidth: contentW }
    );
    y += 20;

    const signatures = [
        { role: 'Oficial de Cumplimiento', name: '' },
        { role: 'Gerente General', name: '' },
        { role: 'Director de RRHH', name: '' },
    ];

    const sigW = (contentW - 20) / 3;
    signatures.forEach((sig, i) => {
        const x = margin + i * (sigW + 10);

        // Line for signature
        doc.setDrawColor(...COLORS.divider);
        doc.setLineWidth(0.5);
        doc.line(x, y + 25, x + sigW, y + 25);

        doc.setFontSize(8);
        doc.setTextColor(...COLORS.dark);
        doc.setFont('helvetica', 'bold');
        doc.text(sig.role, x + sigW / 2, y + 32, { align: 'center' });

        doc.setFontSize(7);
        doc.setTextColor(...COLORS.light);
        doc.setFont('helvetica', 'normal');
        doc.text('Firma y Fecha', x + sigW / 2, y + 38, { align: 'center' });
    });

    y += 55;

    // Disclaimer
    doc.setFillColor(...COLORS.bg);
    doc.roundedRect(margin, y, contentW, 20, 3, 3, 'F');
    doc.setFontSize(6);
    doc.setTextColor(...COLORS.light);
    doc.setFont('helvetica', 'italic');
    const disclaimer = 'Este documento es de carácter confidencial y ha sido generado automáticamente por la plataforma Compliance Pro de Ávila Elgueta Consultores. La información contenida es responsabilidad de la empresa y sus representantes legales. Queda prohibida su reproducción total o parcial sin autorización expresa.';
    const disclaimerLines = doc.splitTextToSize(disclaimer, contentW - 10);
    doc.text(disclaimerLines, margin + 5, y + 6);

    addFooter(pageNum);

    return doc;
}

// ─── Download Helper ───────────────────────────────────────────

export function downloadPDF(doc: jsPDF, filename: string) {
    doc.save(filename);
}

// ─── Quick Generate + Download ─────────────────────────────────

export function generateAndDownloadReport(reportData: PDFReportData) {
    const doc = generateComplianceReport(reportData);
    const sanitizedName = reportData.companyName.replace(/\s+/g, '_').replace(/[^\w]/g, '');
    const filename = `Reporte_Cumplimiento_${typeLabels[reportData.reportType]}_${sanitizedName}_${reportData.period.replace(/\s+/g, '_')}.pdf`;
    downloadPDF(doc, filename);
    return doc;
}
