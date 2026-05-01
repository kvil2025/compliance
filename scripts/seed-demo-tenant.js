"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
var admin = __importStar(require("firebase-admin"));
var dotenv = __importStar(require("dotenv"));
var path = __importStar(require("path"));
// Load .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
if (!admin.apps.length) {
    if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
            }),
        });
    }
    else {
        admin.initializeApp({
            projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        });
    }
}
var db = admin.firestore();
// ─── Raw Demo Data (Copied from lib/demo-data.ts) ───────────────
var tenantId = 'demo-tenant';
var DEMO_TENANT = {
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
var DEMO_MEETINGS = [
    { id: 'meet-001', tenantId: tenantId, title: 'Reunión Quincenal Comité de Cumplimiento', date: new Date('2026-02-14'), time: '10:00', location: 'Sala de Directorio, Piso 5', duration: 75, attendeesCount: 8, topicsCount: 4, agreementsCount: 3, status: 'completed', hasAudio: true, hasTranscript: true },
    { id: 'meet-002', tenantId: tenantId, title: 'Revisión Protocolos de Seguridad Mina', date: new Date('2026-02-07'), time: '09:00', location: 'Oficina Terreno - Faena Norte', duration: 90, attendeesCount: 12, topicsCount: 6, agreementsCount: 4, status: 'completed', hasAudio: true, hasTranscript: true },
    { id: 'meet-003', tenantId: tenantId, title: 'Evaluación Impacto Ambiental Trimestral', date: new Date('2026-01-28'), time: '14:00', location: 'Sala Verde, Edificio Corporativo', duration: 60, attendeesCount: 5, topicsCount: 3, agreementsCount: 2, status: 'completed', hasAudio: false, hasTranscript: false },
    { id: 'meet-004', tenantId: tenantId, title: 'Comité Paritario de Higiene y Seguridad', date: new Date('2026-02-27'), time: '11:00', location: 'Sala de Reuniones B', duration: 60, attendeesCount: 6, topicsCount: 0, agreementsCount: 0, status: 'scheduled', hasAudio: false, hasTranscript: false },
    { id: 'meet-005', tenantId: tenantId, title: 'Revisión Ley Karin - Capacitación Supervisores', date: new Date('2026-01-15'), time: '15:00', location: 'Auditorio Principal', duration: 120, attendeesCount: 25, topicsCount: 5, agreementsCount: 3, status: 'completed', hasAudio: false, hasTranscript: false },
    { id: 'meet-006', tenantId: tenantId, title: 'Sesión Extraordinaria - Incidente Sector Norte', date: new Date('2026-02-03'), time: '08:30', location: 'Sala de Crisis', duration: 45, attendeesCount: 10, topicsCount: 2, agreementsCount: 5, status: 'completed', hasAudio: true, hasTranscript: false },
];
var DEMO_TASKS = [
    { id: 'task-001', tenantId: tenantId, meetingId: 'meet-001', description: 'Evaluar plataformas de canal de denuncias', responsible: 'A.M.', dueDate: new Date('2026-02-28'), status: 'in_progress', priority: 'high', category: 'penal' },
    { id: 'task-002', tenantId: tenantId, meetingId: 'meet-001', description: 'Programar capacitación Ley Karin supervisores', responsible: 'P.L.', dueDate: new Date('2026-03-07'), status: 'pending', priority: 'high', category: 'laboral' },
    { id: 'task-003', tenantId: tenantId, meetingId: 'meet-001', description: 'Elaborar informe incidente ambiental', responsible: 'F.T.', dueDate: new Date('2026-02-21'), status: 'overdue', priority: 'high', category: 'medioambiental' },
    { id: 'task-004', tenantId: tenantId, meetingId: 'meet-001', description: 'Actualizar Manual de Prevención de Delitos', responsible: 'R.U.', dueDate: new Date('2026-03-15'), status: 'pending', priority: 'medium', category: 'penal' },
    { id: 'task-005', tenantId: tenantId, meetingId: 'meet-002', description: 'Realizar simulacro de emergencia sector norte', responsible: 'R.S.', dueDate: new Date('2026-03-01'), status: 'in_progress', priority: 'high', category: 'seguridad' },
    { id: 'task-006', tenantId: tenantId, meetingId: 'meet-002', description: 'Renovar certificaciones ISO 45001', responsible: 'D.R.', dueDate: new Date('2026-04-01'), status: 'pending', priority: 'medium', category: 'seguridad' },
    { id: 'task-007', tenantId: tenantId, meetingId: 'meet-003', description: 'Enviar reporte ambiental Q1 a SERNAGEOMIN', responsible: 'F.T.', dueDate: new Date('2026-03-31'), status: 'pending', priority: 'high', category: 'medioambiental' },
    { id: 'task-008', tenantId: tenantId, meetingId: 'meet-005', description: 'Implementar protocolo de investigación denuncias', responsible: 'A.M.', dueDate: new Date('2026-02-15'), status: 'completed', priority: 'high', category: 'laboral' },
    { id: 'task-009', tenantId: tenantId, meetingId: 'meet-006', description: 'Completar análisis causa raíz incidente', responsible: 'R.S.', dueDate: new Date('2026-02-10'), status: 'completed', priority: 'high', category: 'seguridad' },
    { id: 'task-010', tenantId: tenantId, meetingId: 'meet-006', description: 'Remediación zona afectada sector norte', responsible: 'D.R.', dueDate: new Date('2026-03-20'), status: 'in_progress', priority: 'high', category: 'medioambiental' },
];
var DEMO_TRAININGS = [
    { id: 'train-001', tenantId: tenantId, title: 'Prevención de Riesgos en Minería', category: 'seguridad', totalParticipants: 45, completedParticipants: 38, startDate: new Date('2026-02-15'), dueDate: new Date('2026-03-15'), status: 'in_progress' },
    { id: 'train-002', tenantId: tenantId, title: 'Ley Karin - Acoso Laboral', category: 'laboral', totalParticipants: 145, completedParticipants: 89, startDate: new Date('2026-02-01'), dueDate: new Date('2026-03-31'), status: 'in_progress' },
    { id: 'train-003', tenantId: tenantId, title: 'Modelo de Prevención de Delitos', category: 'penal', totalParticipants: 30, completedParticipants: 30, startDate: new Date('2025-12-01'), dueDate: new Date('2026-01-31'), status: 'completed' },
    { id: 'train-004', tenantId: tenantId, title: 'Gestión Ambiental ISO 14001', category: 'medioambiental', totalParticipants: 20, completedParticipants: 12, startDate: new Date('2026-03-01'), dueDate: new Date('2026-04-15'), status: 'in_progress' },
    { id: 'train-005', tenantId: tenantId, title: 'Uso de EPP en Faena', category: 'seguridad', totalParticipants: 80, completedParticipants: 80, startDate: new Date('2025-11-15'), dueDate: new Date('2026-01-15'), status: 'completed' },
    { id: 'train-006', tenantId: tenantId, title: 'Canal de Denuncias y Whistleblowing', category: 'penal', totalParticipants: 145, completedParticipants: 45, startDate: new Date('2026-03-10'), dueDate: new Date('2026-04-30'), status: 'in_progress' },
    { id: 'train-007', tenantId: tenantId, title: 'Protocolo de Emergencias Mineras', category: 'seguridad', totalParticipants: 60, completedParticipants: 0, startDate: new Date('2026-04-01'), dueDate: new Date('2026-05-15'), status: 'scheduled' },
    { id: 'train-008', tenantId: tenantId, title: 'Código de Ética y Conducta', category: 'penal', totalParticipants: 145, completedParticipants: 120, startDate: new Date('2026-01-10'), dueDate: new Date('2026-02-28'), status: 'in_progress' },
];
var DEMO_RISKS = [
    { id: 'risk-001', tenantId: tenantId, area: 'Canal de Denuncias', description: 'No se ha implementado canal de denuncias anónimo digital', level: 'critical', category: 'penal', status: 'open', daysOpen: 45 },
    { id: 'risk-002', tenantId: tenantId, area: 'Incidente Ambiental', description: 'Informe de incidente sector norte pendiente de envío a autoridad', level: 'high', category: 'medioambiental', status: 'open', daysOpen: 12 },
    { id: 'risk-003', tenantId: tenantId, area: 'Capacitación Ley Karin', description: '56 empleados sin completar capacitación obligatoria', level: 'high', category: 'laboral', status: 'open', daysOpen: 30 },
    { id: 'risk-004', tenantId: tenantId, area: 'Certificación ISO 45001', description: 'Renovación vence en 6 semanas', level: 'medium', category: 'seguridad', status: 'open', daysOpen: 10 },
    { id: 'risk-005', tenantId: tenantId, area: 'Due Diligence Proveedores', description: '3 proveedores sin evaluación de riesgos actualizada', level: 'medium', category: 'penal', status: 'open', daysOpen: 20 },
];
var DEMO_COMPLIANCE_HISTORY = [
    { id: 'snap-001', tenantId: tenantId, period: '2025-09', penal: 55, laboral: 60, ambiental: 45, seguridad: 50, total: 52 },
    { id: 'snap-002', tenantId: tenantId, period: '2025-10', penal: 58, laboral: 62, ambiental: 50, seguridad: 55, total: 56 },
    { id: 'snap-003', tenantId: tenantId, period: '2025-11', penal: 60, laboral: 65, ambiental: 52, seguridad: 60, total: 59 },
    { id: 'snap-004', tenantId: tenantId, period: '2025-12', penal: 65, laboral: 68, ambiental: 58, seguridad: 65, total: 64 },
    { id: 'snap-005', tenantId: tenantId, period: '2026-01', penal: 68, laboral: 70, ambiental: 60, seguridad: 68, total: 67 },
    { id: 'snap-006', tenantId: tenantId, period: '2026-02', penal: 72, laboral: 75, ambiental: 65, seguridad: 72, total: 72 },
];
function clearCollection(collectionPath) {
    return __awaiter(this, void 0, void 0, function () {
        var q, snap, batch;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    q = db.collection(collectionPath).where('tenantId', '==', tenantId);
                    return [4 /*yield*/, q.get()];
                case 1:
                    snap = _a.sent();
                    batch = db.batch();
                    snap.docs.forEach(function (doc) { return batch.delete(doc.ref); });
                    return [4 /*yield*/, batch.commit()];
                case 2:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
function seed() {
    return __awaiter(this, void 0, void 0, function () {
        var ts, batchSize, batch, count, pushToBatch;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Starting seed for tenant: ".concat(tenantId));
                    // Create tenant document
                    return [4 /*yield*/, db.collection('tenants').doc(tenantId).set(DEMO_TENANT)];
                case 1:
                    // Create tenant document
                    _a.sent();
                    console.log('✅ Tenant created');
                    // Clean old data
                    return [4 /*yield*/, clearCollection('meetings')];
                case 2:
                    // Clean old data
                    _a.sent();
                    return [4 /*yield*/, clearCollection('tasks')];
                case 3:
                    _a.sent();
                    return [4 /*yield*/, clearCollection('trainings')];
                case 4:
                    _a.sent();
                    return [4 /*yield*/, clearCollection('risks')];
                case 5:
                    _a.sent();
                    return [4 /*yield*/, clearCollection('compliance_snapshots')];
                case 6:
                    _a.sent();
                    console.log('✅ Old data cleared');
                    ts = admin.firestore.FieldValue.serverTimestamp();
                    batchSize = 500;
                    batch = db.batch();
                    count = 0;
                    pushToBatch = function (col, doc) {
                        var id = doc.id, data = __rest(doc, ["id"]);
                        // ensure dates are timestamps
                        for (var _i = 0, _a = Object.entries(data); _i < _a.length; _i++) {
                            var _b = _a[_i], key = _b[0], val = _b[1];
                            if (val instanceof Date) {
                                data[key] = admin.firestore.Timestamp.fromDate(val);
                            }
                        }
                        var ref = db.collection(col).doc(id);
                        batch.set(ref, __assign(__assign({}, data), { createdAt: ts, updatedAt: ts }));
                        count++;
                    };
                    DEMO_MEETINGS.forEach(function (m) { return pushToBatch('meetings', m); });
                    DEMO_TASKS.forEach(function (t) { return pushToBatch('tasks', t); });
                    DEMO_TRAININGS.forEach(function (t) { return pushToBatch('trainings', t); });
                    DEMO_RISKS.forEach(function (r) { return pushToBatch('risks', r); });
                    // For compliance history, we map them directly
                    DEMO_COMPLIANCE_HISTORY.forEach(function (c) {
                        var id = c.id, data = __rest(c, ["id"]);
                        var ref = db.collection('compliance_snapshots').doc(id);
                        batch.set(ref, __assign(__assign({}, data), { calculatedAt: ts }));
                    });
                    return [4 /*yield*/, batch.commit()];
                case 7:
                    _a.sent();
                    console.log("\u2705 Seeded ".concat(count + DEMO_COMPLIANCE_HISTORY.length, " documents."));
                    process.exit(0);
                    return [2 /*return*/];
            }
        });
    });
}
seed().catch(function (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
});
