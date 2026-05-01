import * as admin from 'firebase-admin';
import * as path from 'path';
if (!admin.apps.length) {
    if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
            }),
        });
    } else {
        admin.initializeApp({
            projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        });
    }
}

const db = admin.firestore();

// ─── Raw Demo Data (Copied from lib/demo-data.ts) ───────────────
const tenantId = 'demo-tenant';

const DEMO_TENANT = {
    name: 'Minera Los Andes SpA (Demo)',
    rut: '76.123.410-K',
    industry: 'Minería',
    address: 'Av. Alameda 1234, Of. 501',
    city: 'Santiago',
    region: 'Metropolitana',
    contactPerson: 'Roberto Ulloa',
    contactEmail: 'roberto@mineralosandes.cl',
    contactPhone: '+56 9 8765 4321',
    status: 'active',
    subscription: 'professional',
    totalEmployees: 145,
    activeTrainings: 8,
    meetingsCount: 14,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
};

const DEMO_MEETINGS = [
    { id: 'meet-001', tenantId, title: 'Reunión Quincenal Comité de Cumplimiento', date: new Date('2026-02-14'), time: '10:00', location: 'Sala de Directorio, Piso 5', duration: 75, attendeesCount: 8, topicsCount: 4, agreementsCount: 3, status: 'completed', hasAudio: true, hasTranscript: true },
    { id: 'meet-002', tenantId, title: 'Revisión Protocolos de Seguridad Mina', date: new Date('2026-02-07'), time: '09:00', location: 'Oficina Terreno - Faena Norte', duration: 90, attendeesCount: 12, topicsCount: 6, agreementsCount: 4, status: 'completed', hasAudio: true, hasTranscript: true },
    { id: 'meet-003', tenantId, title: 'Evaluación Impacto Ambiental Trimestral', date: new Date('2026-01-28'), time: '14:00', location: 'Sala Verde, Edificio Corporativo', duration: 60, attendeesCount: 5, topicsCount: 3, agreementsCount: 2, status: 'completed', hasAudio: false, hasTranscript: false },
    { id: 'meet-004', tenantId, title: 'Comité Paritario de Higiene y Seguridad', date: new Date('2026-02-27'), time: '11:00', location: 'Sala de Reuniones B', duration: 60, attendeesCount: 6, topicsCount: 0, agreementsCount: 0, status: 'scheduled', hasAudio: false, hasTranscript: false },
    { id: 'meet-005', tenantId, title: 'Revisión Ley Karin - Capacitación Supervisores', date: new Date('2026-01-15'), time: '15:00', location: 'Auditorio Principal', duration: 120, attendeesCount: 25, topicsCount: 5, agreementsCount: 3, status: 'completed', hasAudio: false, hasTranscript: false },
    { id: 'meet-006', tenantId, title: 'Sesión Extraordinaria - Incidente Sector Norte', date: new Date('2026-02-03'), time: '08:30', location: 'Sala de Crisis', duration: 45, attendeesCount: 10, topicsCount: 2, agreementsCount: 5, status: 'completed', hasAudio: true, hasTranscript: false },
];

const DEMO_TASKS = [
    { id: 'task-001', tenantId, meetingId: 'meet-001', description: 'Evaluar plataformas de canal de denuncias', responsible: 'A.M.', dueDate: new Date('2026-02-28'), status: 'in_progress', priority: 'high', category: 'penal' },
    { id: 'task-002', tenantId, meetingId: 'meet-001', description: 'Programar capacitación Ley Karin supervisores', responsible: 'P.L.', dueDate: new Date('2026-03-07'), status: 'pending', priority: 'high', category: 'laboral' },
    { id: 'task-003', tenantId, meetingId: 'meet-001', description: 'Elaborar informe incidente ambiental', responsible: 'F.T.', dueDate: new Date('2026-02-21'), status: 'overdue', priority: 'high', category: 'medioambiental' },
    { id: 'task-004', tenantId, meetingId: 'meet-001', description: 'Actualizar Manual de Prevención de Delitos', responsible: 'R.U.', dueDate: new Date('2026-03-15'), status: 'pending', priority: 'medium', category: 'penal' },
    { id: 'task-005', tenantId, meetingId: 'meet-002', description: 'Realizar simulacro de emergencia sector norte', responsible: 'R.S.', dueDate: new Date('2026-03-01'), status: 'in_progress', priority: 'high', category: 'seguridad' },
    { id: 'task-006', tenantId, meetingId: 'meet-002', description: 'Renovar certificaciones ISO 45001', responsible: 'D.R.', dueDate: new Date('2026-04-01'), status: 'pending', priority: 'medium', category: 'seguridad' },
    { id: 'task-007', tenantId, meetingId: 'meet-003', description: 'Enviar reporte ambiental Q1 a SERNAGEOMIN', responsible: 'F.T.', dueDate: new Date('2026-03-31'), status: 'pending', priority: 'high', category: 'medioambiental' },
    { id: 'task-008', tenantId, meetingId: 'meet-005', description: 'Implementar protocolo de investigación denuncias', responsible: 'A.M.', dueDate: new Date('2026-02-15'), status: 'completed', priority: 'high', category: 'laboral' },
    { id: 'task-009', tenantId, meetingId: 'meet-006', description: 'Completar análisis causa raíz incidente', responsible: 'R.S.', dueDate: new Date('2026-02-10'), status: 'completed', priority: 'high', category: 'seguridad' },
    { id: 'task-010', tenantId, meetingId: 'meet-006', description: 'Remediación zona afectada sector norte', responsible: 'D.R.', dueDate: new Date('2026-03-20'), status: 'in_progress', priority: 'high', category: 'medioambiental' },
];

const DEMO_TRAININGS = [
    { id: 'train-001', tenantId, title: 'Prevención de Riesgos en Minería', category: 'seguridad', totalParticipants: 45, completedParticipants: 38, startDate: new Date('2026-02-15'), dueDate: new Date('2026-03-15'), status: 'in_progress' },
    { id: 'train-002', tenantId, title: 'Ley Karin - Acoso Laboral', category: 'laboral', totalParticipants: 145, completedParticipants: 89, startDate: new Date('2026-02-01'), dueDate: new Date('2026-03-31'), status: 'in_progress' },
    { id: 'train-003', tenantId, title: 'Modelo de Prevención de Delitos', category: 'penal', totalParticipants: 30, completedParticipants: 30, startDate: new Date('2025-12-01'), dueDate: new Date('2026-01-31'), status: 'completed' },
    { id: 'train-004', tenantId, title: 'Gestión Ambiental ISO 14001', category: 'medioambiental', totalParticipants: 20, completedParticipants: 12, startDate: new Date('2026-03-01'), dueDate: new Date('2026-04-15'), status: 'in_progress' },
    { id: 'train-005', tenantId, title: 'Uso de EPP en Faena', category: 'seguridad', totalParticipants: 80, completedParticipants: 80, startDate: new Date('2025-11-15'), dueDate: new Date('2026-01-15'), status: 'completed' },
    { id: 'train-006', tenantId, title: 'Canal de Denuncias y Whistleblowing', category: 'penal', totalParticipants: 145, completedParticipants: 45, startDate: new Date('2026-03-10'), dueDate: new Date('2026-04-30'), status: 'in_progress' },
    { id: 'train-007', tenantId, title: 'Protocolo de Emergencias Mineras', category: 'seguridad', totalParticipants: 60, completedParticipants: 0, startDate: new Date('2026-04-01'), dueDate: new Date('2026-05-15'), status: 'scheduled' },
    { id: 'train-008', tenantId, title: 'Código de Ética y Conducta', category: 'penal', totalParticipants: 145, completedParticipants: 120, startDate: new Date('2026-01-10'), dueDate: new Date('2026-02-28'), status: 'in_progress' },
];

const DEMO_RISKS = [
    { id: 'risk-001', tenantId, area: 'Canal de Denuncias', description: 'No se ha implementado canal de denuncias anónimo digital', level: 'critical', category: 'penal', status: 'open', daysOpen: 45 },
    { id: 'risk-002', tenantId, area: 'Incidente Ambiental', description: 'Informe de incidente sector norte pendiente de envío a autoridad', level: 'high', category: 'medioambiental', status: 'open', daysOpen: 12 },
    { id: 'risk-003', tenantId, area: 'Capacitación Ley Karin', description: '56 empleados sin completar capacitación obligatoria', level: 'high', category: 'laboral', status: 'open', daysOpen: 30 },
    { id: 'risk-004', tenantId, area: 'Certificación ISO 45001', description: 'Renovación vence en 6 semanas', level: 'medium', category: 'seguridad', status: 'open', daysOpen: 10 },
    { id: 'risk-005', tenantId, area: 'Due Diligence Proveedores', description: '3 proveedores sin evaluación de riesgos actualizada', level: 'medium', category: 'penal', status: 'open', daysOpen: 20 },
];

const DEMO_COMPLIANCE_HISTORY = [
    { id: 'snap-001', tenantId, period: '2025-09', penal: 55, laboral: 60, ambiental: 45, seguridad: 50, total: 52 },
    { id: 'snap-002', tenantId, period: '2025-10', penal: 58, laboral: 62, ambiental: 50, seguridad: 55, total: 56 },
    { id: 'snap-003', tenantId, period: '2025-11', penal: 60, laboral: 65, ambiental: 52, seguridad: 60, total: 59 },
    { id: 'snap-004', tenantId, period: '2025-12', penal: 65, laboral: 68, ambiental: 58, seguridad: 65, total: 64 },
    { id: 'snap-005', tenantId, period: '2026-01', penal: 68, laboral: 70, ambiental: 60, seguridad: 68, total: 67 },
    { id: 'snap-006', tenantId, period: '2026-02', penal: 72, laboral: 75, ambiental: 65, seguridad: 72, total: 72 },
];

async function clearCollection(collectionPath: string) {
    const q = db.collection(collectionPath).where('tenantId', '==', tenantId);
    const snap = await q.get();
    const batch = db.batch();
    snap.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
}

async function seed() {
    console.log(`Starting seed for tenant: ${tenantId}`);

    // Create tenant document
    await db.collection('tenants').doc(tenantId).set(DEMO_TENANT);
    console.log('✅ Tenant created');

    // Clean old data
    await clearCollection('meetings');
    await clearCollection('tasks');
    await clearCollection('trainings');
    await clearCollection('risks');
    await clearCollection('compliance_snapshots');
    console.log('✅ Old data cleared');

    const ts = admin.firestore.FieldValue.serverTimestamp();

    const batchSize = 500;
    let batch = db.batch();
    let count = 0;

    const pushToBatch = (col: string, doc: any) => {
        const { id, ...data } = doc;
        // ensure dates are timestamps
        for (const [key, val] of Object.entries(data)) {
            if (val instanceof Date) {
                data[key] = admin.firestore.Timestamp.fromDate(val);
            }
        }
        const ref = db.collection(col).doc(id);
        batch.set(ref, { ...data, createdAt: ts, updatedAt: ts });
        count++;
    };

    DEMO_MEETINGS.forEach(m => pushToBatch('meetings', m));
    DEMO_TASKS.forEach(t => pushToBatch('tasks', t));
    DEMO_TRAININGS.forEach(t => pushToBatch('trainings', t));
    DEMO_RISKS.forEach(r => pushToBatch('risks', r));
    
    // For compliance history, we map them directly
    DEMO_COMPLIANCE_HISTORY.forEach(c => {
        const { id, ...data } = c;
        const ref = db.collection('compliance_snapshots').doc(id);
        batch.set(ref, { ...data, calculatedAt: ts });
    });

    await batch.commit();
    console.log(`✅ Seeded ${count + DEMO_COMPLIANCE_HISTORY.length} documents.`);
    process.exit(0);
}

seed().catch(err => {
    console.error('Seeding failed:', err);
    process.exit(1);
});
