/**
 * Script para consultar leads de demo en Firestore.
 * USO: node scripts/query-leads.js
 *
 * SEGURIDAD: Las credenciales se leen desde .env.local
 * NUNCA hardcodear API keys en archivos de código.
 */
const path = require('path');

// Cargar variables de entorno desde .env.local
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env.local') });

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, orderBy, query, limit } = require('firebase/firestore');

// Validar que las variables existan
const requiredVars = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
];

for (const v of requiredVars) {
  if (!process.env[v]) {
    console.error(`❌ Variable de entorno ${v} no encontrada. Asegúrate de tener .env.local configurado.`);
    process.exit(1);
  }
}

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function queryLeads() {
  try {
    // FIX: Colección correcta es 'demo_requests', no 'demo_leads'
    console.log('\n🔍 Consultando colección demo_requests en Firestore...\n');
    const leadsRef = collection(db, 'demo_requests');
    const q = query(leadsRef, orderBy('timestamp', 'desc'), limit(10));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      console.log('📭 No hay leads registrados todavía en demo_requests.\n');
    } else {
      console.log(`✅ Se encontraron ${snapshot.size} leads:\n`);
      console.log('─'.repeat(60));
      let i = 0;
      snapshot.forEach((doc) => {
        i++;
        const d = doc.data();
        const fecha = d.timestamp?.toDate?.()?.toLocaleString('es-CL') || 'Sin fecha';
        console.log(`[${i}] 📧 ${d.email}`);
        console.log(`    👤 Nombre:  ${d.name}`);
        console.log(`    🏢 Empresa: ${d.company || '(no indicada)'}`);
        console.log(`    📅 Fecha:   ${fecha}`);
        console.log(`    🔖 Fuente:  ${d.source || 'desconocida'}`);
        console.log('─'.repeat(60));
      });
    }
    process.exit(0);
  } catch (err) {
    console.error('❌ Error al consultar Firestore:', err.message);
    process.exit(1);
  }
}

queryLeads();
