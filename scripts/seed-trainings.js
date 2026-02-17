// Script to populate Firestore with 12 sample trainings
// Run with: node scripts/seed-trainings.js

const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json');

// Initialize Firebase Admin
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Training data
const trainings = [
    // CUMPLIMIENTO PENAL
    {
        title: "Introducción a la Ley 20.393: Responsabilidad Penal de las Personas Jurídicas",
        description: "Comprende el marco legal de la Ley 20.393, identifica los delitos que aplican a las empresas y conoce las consecuencias de no cumplir.",
        category: "penal",
        type: "induction",
        modality: "virtual",
        startDate: new Date("2026-03-15T10:00:00"),
        duration: 45,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "María González Pérez",
        instructorEmail: "maria.gonzalez@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["Gerencia", "Jefaturas", "Todo el personal"],
        maxParticipants: 50,
        participants: [],
        objectives: [
            "Comprender el marco legal de la Ley 20.393",
            "Identificar los delitos que aplican a las empresas",
            "Conocer las consecuencias de no cumplir",
            "Entender el rol del Modelo de Prevención de Delitos (MPD)"
        ],
        topics: [
            "Historia y contexto de la ley",
            "Delitos base: cohecho, lavado de activos, financiamiento del terrorismo",
            "Sanciones y multas",
            "Beneficios de implementar un MPD certificado",
            "Casos reales en Chile"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    },
    {
        title: "Modelo de Prevención de Delitos: Implementación Práctica",
        description: "Diseña e implementa un MPD efectivo, identifica riesgos penales en la organización y prepárate para la certificación.",
        category: "penal",
        type: "specialized",
        modality: "virtual",
        startDate: new Date("2026-03-22T14:00:00"),
        duration: 60,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Carlos Ramírez Silva",
        instructorEmail: "carlos.ramirez@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["Encargado de Cumplimiento", "Gerencia", "RRHH"],
        maxParticipants: 30,
        participants: [],
        objectives: [
            "Diseñar e implementar un MPD efectivo",
            "Identificar riesgos penales en la organización",
            "Establecer controles y procedimientos",
            "Prepararse para la certificación"
        ],
        topics: [
            "Los 4 pilares del MPD",
            "Matriz de riesgos penales",
            "Canal de denuncias efectivo",
            "Capacitación obligatoria",
            "Proceso de certificación ante la UAF"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    },
    {
        title: "Canal de Denuncias y Protección de Denunciantes",
        description: "Implementa un canal de denuncias conforme a la ley, protege a los denunciantes e investiga denuncias de forma efectiva.",
        category: "penal",
        type: "refresher",
        modality: "virtual",
        startDate: new Date("2026-04-05T11:00:00"),
        duration: 30,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Patricia Morales Díaz",
        instructorEmail: "patricia.morales@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["RRHH", "Gerencia", "Encargado de Cumplimiento"],
        maxParticipants: 40,
        participants: [],
        objectives: [
            "Implementar un canal de denuncias conforme a la ley",
            "Proteger a los denunciantes",
            "Investigar denuncias de forma efectiva",
            "Documentar correctamente"
        ],
        topics: [
            "Ley 21.643 de protección de denunciantes",
            "Requisitos del canal de denuncias",
            "Anonimato y confidencialidad",
            "Proceso de investigación",
            "Sanciones por represalias"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    },

    // CUMPLIMIENTO LABORAL
    {
        title: "Derechos Fundamentales en el Trabajo",
        description: "Conoce los derechos laborales fundamentales, previene discriminación y acoso laboral, y promueve ambientes de trabajo dignos.",
        category: "laboral",
        type: "induction",
        modality: "virtual",
        startDate: new Date("2026-03-18T09:00:00"),
        duration: 45,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Andrea Fuentes López",
        instructorEmail: "andrea.fuentes@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["Todo el personal"],
        maxParticipants: 100,
        participants: [],
        objectives: [
            "Conocer los derechos laborales fundamentales",
            "Prevenir discriminación y acoso laboral",
            "Promover ambientes de trabajo dignos",
            "Cumplir con la normativa vigente"
        ],
        topics: [
            "Código del Trabajo: derechos básicos",
            "No discriminación (Ley Zamudio)",
            "Acoso laboral y sexual (Ley 20.607)",
            "Igualdad de remuneraciones",
            "Conciliación trabajo-familia"
        ],
        materials: [],
        status: "in_progress",
        certificateIssued: false
    },
    {
        title: "Prevención de Acoso Laboral y Sexual",
        description: "Identifica conductas de acoso, implementa protocolos de prevención e investiga denuncias correctamente.",
        category: "laboral",
        type: "specialized",
        modality: "virtual",
        startDate: new Date("2026-03-25T15:00:00"),
        duration: 50,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Roberto Sánchez Muñoz",
        instructorEmail: "roberto.sanchez@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["RRHH", "Jefaturas", "Todo el personal"],
        maxParticipants: 60,
        participants: [],
        objectives: [
            "Identificar conductas de acoso",
            "Implementar protocolos de prevención",
            "Investigar denuncias correctamente",
            "Sancionar conductas inapropiadas"
        ],
        topics: [
            "Definición legal de acoso laboral y sexual",
            "Tipos de acoso y ejemplos",
            "Obligaciones del empleador",
            "Protocolo de investigación",
            "Medidas preventivas",
            "Casos prácticos"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    },
    {
        title: "Gestión de Jornada Laboral y Horas Extras",
        description: "Cumple con límites de jornada laboral, gestiona horas extras correctamente e implementa sistemas de control.",
        category: "laboral",
        type: "specialized",
        modality: "virtual",
        startDate: new Date("2026-04-08T10:00:00"),
        duration: 40,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Claudia Torres Vera",
        instructorEmail: "claudia.torres@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["RRHH", "Jefaturas", "Operaciones"],
        maxParticipants: 40,
        participants: [],
        objectives: [
            "Cumplir con límites de jornada laboral",
            "Gestionar horas extras correctamente",
            "Implementar sistemas de control",
            "Evitar multas de la Dirección del Trabajo"
        ],
        topics: [
            "Jornada ordinaria: 45 horas semanales",
            "Horas extraordinarias: límites y pago",
            "Descansos obligatorios",
            "Registro de asistencia (Ley 21.327)",
            "Fiscalización de la DT"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    },

    // CUMPLIMIENTO AMBIENTAL
    {
        title: "Introducción a la Normativa Ambiental Chilena",
        description: "Comprende el marco regulatorio ambiental, identifica obligaciones y conoce los organismos fiscalizadores.",
        category: "medioambiental",
        type: "induction",
        modality: "virtual",
        startDate: new Date("2026-03-20T11:00:00"),
        duration: 45,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Jorge Valdés Rojas",
        instructorEmail: "jorge.valdes@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["Gerencia", "Operaciones", "Jefaturas"],
        maxParticipants: 50,
        participants: [],
        objectives: [
            "Comprender el marco regulatorio ambiental",
            "Identificar obligaciones ambientales de la empresa",
            "Conocer los organismos fiscalizadores",
            "Prevenir sanciones ambientales"
        ],
        topics: [
            "Ley 19.300 de Bases del Medio Ambiente",
            "Superintendencia del Medio Ambiente (SMA)",
            "Evaluación de Impacto Ambiental (SEIA)",
            "Normas de emisión y calidad",
            "Sanciones y multas ambientales"
        ],
        materials: [],
        status: "completed",
        completionRate: 100,
        certificateIssued: true
    },
    {
        title: "Gestión de Residuos y Economía Circular",
        description: "Implementa gestión correcta de residuos, cumple con la Ley REP y aplica principios de economía circular.",
        category: "medioambiental",
        type: "specialized",
        modality: "hybrid",
        startDate: new Date("2026-03-27T14:00:00"),
        duration: 50,
        location: "Sala de Capacitaciones - Oficina Central",
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Daniela Contreras Pino",
        instructorEmail: "daniela.contreras@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["Operaciones", "Producción", "Logística"],
        maxParticipants: 35,
        participants: [],
        objectives: [
            "Implementar gestión correcta de residuos",
            "Cumplir con la Ley REP",
            "Aplicar principios de economía circular",
            "Reducir impacto ambiental"
        ],
        topics: [
            "Ley 20.920 de Responsabilidad Extendida del Productor (REP)",
            "Clasificación de residuos",
            "Almacenamiento y transporte",
            "Declaración de residuos (RETC)",
            "Economía circular: reducir, reutilizar, reciclar"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    },
    {
        title: "Cambio Climático y Huella de Carbono Empresarial",
        description: "Comprende el impacto del cambio climático, calcula la huella de carbono e implementa estrategias de reducción.",
        category: "medioambiental",
        type: "certification",
        modality: "virtual",
        startDate: new Date("2026-04-10T16:00:00"),
        duration: 40,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Felipe Navarro Castro",
        instructorEmail: "felipe.navarro@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["Gerencia", "Sustentabilidad", "Operaciones"],
        maxParticipants: 30,
        participants: [],
        objectives: [
            "Comprender el impacto del cambio climático",
            "Calcular la huella de carbono",
            "Implementar estrategias de reducción",
            "Reportar emisiones correctamente"
        ],
        topics: [
            "Marco legal: Ley de Cambio Climático",
            "Huella de carbono: alcances 1, 2 y 3",
            "Metodologías de cálculo",
            "Estrategias de mitigación",
            "Reporte de emisiones (HuellaChile)"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    },

    // SEGURIDAD Y SALUD OCUPACIONAL
    {
        title: "Ley 16.744: Sistema de Seguridad Social en Accidentes del Trabajo",
        description: "Comprende el sistema de seguridad social, previene accidentes del trabajo y gestiona enfermedades profesionales.",
        category: "seguridad",
        type: "induction",
        modality: "virtual",
        startDate: new Date("2026-03-12T09:00:00"),
        duration: 45,
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Rodrigo Espinoza Muñoz",
        instructorEmail: "rodrigo.espinoza@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["Todo el personal"],
        maxParticipants: 80,
        participants: [],
        objectives: [
            "Comprender el sistema de seguridad social",
            "Prevenir accidentes del trabajo",
            "Gestionar enfermedades profesionales",
            "Cumplir con obligaciones del empleador"
        ],
        topics: [
            "Ley 16.744: cobertura y beneficios",
            "Accidentes del trabajo y trayecto",
            "Enfermedades profesionales",
            "Organismos administradores (mutualidades)",
            "DIAT: Denuncia Individual de Accidente del Trabajo"
        ],
        materials: [],
        status: "completed",
        completionRate: 95,
        certificateIssued: true
    },
    {
        title: "Identificación de Peligros y Evaluación de Riesgos (IPER)",
        description: "Identifica peligros en el lugar de trabajo, evalúa y controla riesgos e implementa medidas preventivas.",
        category: "seguridad",
        type: "specialized",
        modality: "in_person",
        startDate: new Date("2026-03-28T10:00:00"),
        duration: 60,
        location: "Centro de Capacitación - Planta Industrial",
        instructor: "Mónica Reyes Soto",
        instructorEmail: "monica.reyes@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["Operaciones", "Supervisores", "Comité Paritario"],
        maxParticipants: 25,
        participants: [],
        objectives: [
            "Identificar peligros en el lugar de trabajo",
            "Evaluar y controlar riesgos",
            "Implementar medidas preventivas",
            "Crear una cultura de seguridad"
        ],
        topics: [
            "Metodología IPER",
            "Tipos de peligros (físicos, químicos, biológicos, ergonómicos)",
            "Matriz de riesgos",
            "Jerarquía de controles",
            "Procedimientos de trabajo seguro",
            "Elementos de protección personal (EPP)"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    },
    {
        title: "Protocolo de Vigilancia de Riesgos Psicosociales",
        description: "Identifica factores de riesgo psicosocial, implementa el protocolo MINSAL y promueve bienestar laboral.",
        category: "seguridad",
        type: "workshop",
        modality: "hybrid",
        startDate: new Date("2026-04-12T14:00:00"),
        duration: 50,
        location: "Auditorio Principal",
        virtualLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        instructor: "Valentina Campos Herrera",
        instructorEmail: "valentina.campos@compliancepro.cl",
        instructorOrganization: "Compliance Pro",
        targetAudience: ["RRHH", "Jefaturas", "Comité Paritario"],
        maxParticipants: 40,
        participants: [],
        objectives: [
            "Identificar factores de riesgo psicosocial",
            "Implementar el protocolo MINSAL",
            "Evaluar y gestionar riesgos",
            "Promover bienestar laboral"
        ],
        topics: [
            "Protocolo de Vigilancia de Riesgos Psicosociales (MINSAL)",
            "Factores de riesgo: carga de trabajo, autonomía, relaciones",
            "Cuestionario SUSESO/ISTAS 21",
            "Niveles de riesgo y medidas correctivas",
            "Salud mental en el trabajo"
        ],
        materials: [],
        status: "scheduled",
        certificateIssued: false
    }
];

async function seedTrainings() {
    console.log('🌱 Starting to seed trainings...');

    try {
        // Get tenant ID (use the first user's tenantId or create a default one)
        const tenantId = "demo-tenant-001"; // Replace with actual tenant ID
        const createdBy = "demo-user-001"; // Replace with actual user ID

        for (let i = 0; i < trainings.length; i++) {
            const training = trainings[i];

            const trainingData = {
                ...training,
                tenantId,
                createdBy,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            };

            const docRef = await db.collection('trainings').add(trainingData);
            console.log(`✅ Created training ${i + 1}/12: ${training.title} (ID: ${docRef.id})`);
        }

        console.log('\n🎉 Successfully seeded all 12 trainings!');
        console.log('\n📊 Summary:');
        console.log('- Cumplimiento Penal: 3 trainings');
        console.log('- Cumplimiento Laboral: 3 trainings');
        console.log('- Cumplimiento Ambiental: 3 trainings');
        console.log('- Seguridad y Salud Ocupacional: 3 trainings');
        console.log('\nTotal: 12 trainings');

    } catch (error) {
        console.error('❌ Error seeding trainings:', error);
    } finally {
        process.exit();
    }
}

seedTrainings();
