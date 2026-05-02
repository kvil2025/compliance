/**
 * Script para ver y gestionar la colección authorized_emails en Firestore.
 *
 * USO:
 *   node scripts/query-authorized-emails.js          → lista todos
 *   node scripts/query-authorized-emails.js add email@ejemplo.com super_admin
 *   node scripts/query-authorized-emails.js deactivate email@ejemplo.com
 *
 * ROLES disponibles: super_admin | admin_client | user
 */
const path = require('path');
const fs = require('fs');

// Leer .env.local manualmente (sin dotenv)
const envPath = path.resolve(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf-8').split('\n').forEach(line => {
    const [key, ...rest] = line.split('=');
    if (key && rest.length) process.env[key.trim()] = rest.join('=').trim().replace(/^["']|["']$/g, '');
  });
}

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, doc, setDoc, updateDoc, serverTimestamp } = require('firebase/firestore');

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

const ROLE_EMOJI = {
  super_admin: '👑',
  admin_client: '🏢',
  user: '👤',
};

async function listEmails() {
  console.log('\n🔒 EMAILS AUTORIZADOS — Compliance Pro\n');
  const snapshot = await getDocs(collection(db, 'authorized_emails'));

  if (snapshot.empty) {
    console.log('⚠️  Colección authorized_emails está VACÍA.');
    console.log('   Nadie puede ingresar a la aplicación.\n');
    console.log('   Para agregar un email:');
    console.log('   node scripts/query-authorized-emails.js add tu@email.com super_admin\n');
    return;
  }

  const active = [];
  const inactive = [];

  snapshot.forEach(docSnap => {
    const d = docSnap.data();
    const entry = {
      email: docSnap.id,
      role: d.role || 'user',
      active: d.active !== false,
      addedAt: d.addedAt?.toDate?.()?.toLocaleDateString('es-CL') || 'desconocido',
      tenantId: d.tenantId || null,
    };
    if (entry.active) active.push(entry);
    else inactive.push(entry);
  });

  console.log(`✅ Activos (${active.length}):`);
  console.log('─'.repeat(65));
  active.forEach((e, i) => {
    const role = ROLE_EMOJI[e.role] || '👤';
    console.log(`[${i + 1}] ${role}  ${e.email}`);
    console.log(`     Rol: ${e.role}${e.tenantId ? ' | Tenant: ' + e.tenantId : ''} | Desde: ${e.addedAt}`);
  });

  if (inactive.length > 0) {
    console.log(`\n🚫 Inactivos (${inactive.length}):`);
    console.log('─'.repeat(65));
    inactive.forEach((e, i) => {
      console.log(`[${i + 1}] ❌  ${e.email} (${e.role})`);
    });
  }

  console.log('\n');
}

async function addEmail(email, role = 'admin_client') {
  const normalized = email.toLowerCase().trim();
  const validRoles = ['super_admin', 'admin_client', 'user'];

  if (!validRoles.includes(role)) {
    console.error(`❌ Rol inválido: "${role}". Usa: ${validRoles.join(' | ')}`);
    process.exit(1);
  }

  await setDoc(doc(db, 'authorized_emails', normalized), {
    role,
    active: true,
    addedAt: serverTimestamp(),
    addedBy: 'script',
  });

  const emoji = ROLE_EMOJI[role] || '👤';
  console.log(`\n✅ Email autorizado: ${emoji} ${normalized} (${role})\n`);
}

async function deactivateEmail(email) {
  const normalized = email.toLowerCase().trim();
  await updateDoc(doc(db, 'authorized_emails', normalized), {
    active: false,
    deactivatedAt: serverTimestamp(),
  });
  console.log(`\n🚫 Email desactivado: ${normalized}\n`);
}

// ── Entry point ────────────────────────────────────────────────
async function main() {
  const [,, action, email, role] = process.argv;

  try {
    if (!action || action === 'list') {
      await listEmails();
    } else if (action === 'add' && email) {
      await addEmail(email, role || 'admin_client');
    } else if (action === 'deactivate' && email) {
      await deactivateEmail(email);
    } else {
      console.log('\nUSO:');
      console.log('  node scripts/query-authorized-emails.js              → listar todos');
      console.log('  node scripts/query-authorized-emails.js add email@x.com super_admin');
      console.log('  node scripts/query-authorized-emails.js deactivate email@x.com\n');
    }
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

main();
