# Compliance Pro — Developer Guide

> Stack: **Next.js 14 + Firebase + Vercel**
> Última actualización: Mayo 2026 | Score: 96/100

---

## Índice

1. [Visión General](#1-visión-general)
2. [Stack Tecnológico](#2-stack-tecnológico)
3. [Estructura del Proyecto](#3-estructura-del-proyecto)
4. [Variables de Entorno](#4-variables-de-entorno)
5. [Arquitectura de Datos](#5-arquitectura-de-datos)
6. [Autenticación y Autorización](#6-autenticación-y-autorización)
7. [Servicios Firestore](#7-servicios-firestore)
8. [API Routes](#8-api-routes)
9. [Contextos React](#9-contextos-react)
10. [Rutas y Navegación](#10-rutas-y-navegación)
11. [Seguridad](#11-seguridad)
12. [Marco Legal Chileno](#12-marco-legal-chileno)
13. [Deploy](#13-deploy)
14. [Pendientes y Roadmap](#14-pendientes-y-roadmap)

---

## 1. Visión General

Compliance Pro es un **SaaS multi-tenant** para gestión de cumplimiento normativo en empresas chilenas. Permite:

- Gestionar múltiples empresas (tenants) desde una sola cuenta
- Registrar reuniones de comité de ética y Ley Karin
- Gestionar compromisos, capacitaciones y riesgos
- Generar reportes PDF y certificados de participación
- Calcular score de cumplimiento normativo

**Usuarios objetivo:** Estudios de abogados, consultoras de compliance, empresas medianas chilenas.

**Marco legal:** Ley 20.393, Ley 21.643 (Ley Karin), Ley 16.744, Ley 19.628, Ley 21.595, ISO 14001.

---

## 2. Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 14 (App Router) |
| Auth | Firebase Authentication (Google OAuth) |
| Base de datos | Cloud Firestore |
| Hosting | Vercel |
| Admin SDK | firebase-admin (server-side) |
| PDF | jsPDF |
| Estilos | Tailwind CSS |
| Íconos | Lucide React |
| Tipado | TypeScript estricto |

---

## 3. Estructura del Proyecto

```
compliance-pro/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page pública
│   ├── layout.tsx                # Root layout con providers
│   ├── providers.tsx             # Client providers wrapper
│   ├── sitemap.ts                # SEO sitemap dinámico
│   ├── robots.ts                 # robots.txt dinámico
│   ├── error.tsx                 # Error boundary global
│   ├── global-error.tsx          # Error boundary raíz
│   │
│   ├── login/                    # Página de login (noindex)
│   ├── auth/login/               # Callback de Google OAuth
│   ├── solicitar-demo/           # Formulario de captación leads
│   ├── privacidad/               # Política de privacidad
│   ├── terminos/                 # Términos y condiciones
│   │
│   ├── empresas/                 # Selección y creación de tenants
│   │   ├── page.tsx              # Grid de empresas con counters reales
│   │   └── nueva/page.tsx        # Formulario nueva empresa
│   │
│   ├── dashboard/                # Área privada (protegida por middleware)
│   │   ├── page.tsx              # Dashboard principal con KPIs
│   │   ├── layout.tsx            # Layout con DashboardLayout
│   │   ├── bitacora/             # Reuniones comité (Ley Karin)
│   │   │   ├── page.tsx          # Lista paginada (startAfter cursor)
│   │   │   ├── new/              # Nueva reunión
│   │   │   └── [id]/             # Detalle y edición
│   │   ├── academia/             # Módulo de capacitaciones
│   │   │   ├── page.tsx          # Catálogo de cursos
│   │   │   ├── admin/            # Panel admin de cursos
│   │   │   ├── new/              # Nuevo curso
│   │   │   └── [id]/             # Detalle y edición
│   │   ├── onboarding/           # Checklists de cumplimiento
│   │   ├── reportes/             # Generación de PDFs
│   │   ├── admin/                # Panel super_admin
│   │   └── config/               # Configuración empresa
│   │
│   └── api/                      # API Routes (server-side)
│       ├── auth/session/         # POST: crear sesión HMAC
│       ├── auth/logout/          # POST: destruir sesión
│       ├── auth/demo/            # POST: sesión modo demo
│       ├── contact/              # POST: formulario contacto
│       ├── tenants/[tenantId]/   # DELETE: cascade delete tenant
│       ├── meetings/[meetingId]/ # DELETE: cascade delete reunión
│       └── courses/[courseId]/   # DELETE: cascade delete curso
│
├── components/
│   ├── DashboardLayout.tsx       # Shell del dashboard (nav, sidebar)
│   ├── ProtectedRoute.tsx        # Guard de rutas client-side
│   ├── SkeletonLoaders.tsx       # Skeletons de carga (SkeletonCard, etc.)
│   ├── ElguetaLogo.tsx           # Logo de la marca
│   ├── DemoLeadModal.tsx         # Modal captación leads demo
│   ├── AudioRecorder.tsx         # Grabación de audio (Ley Karin)
│   └── certificates/
│       ├── Certificate.tsx       # Componente visual del certificado
│       └── GenerateCertificatesModal.tsx
│
├── contexts/
│   ├── AuthContext.tsx           # Auth state + whitelist authorized_emails
│   ├── TenantContext.tsx         # Tenant seleccionado + CRUD tenants
│   └── AcademiaContext.tsx       # Cursos desde Firestore (sin localStorage)
│
├── hooks/
│   └── useFirestorePagination.ts # Hook genérico paginación cursor-based
│
├── lib/
│   ├── firebase.ts               # Firebase client SDK init
│   ├── firebase-admin.ts         # Firebase Admin SDK init (server-side)
│   ├── firestore-services.ts     # Capa DAL: todos los queries Firestore
│   ├── session.ts                # Firma HMAC-SHA256 de cookies
│   ├── crypto.ts                 # AES-256 + maskRut/maskName/maskEmail
│   ├── audit.ts                  # Log de auditoría
│   ├── cascade-delete.ts         # Borrado en batch con Admin SDK
│   ├── pdf-generator.ts          # Generación PDF con jsPDF
│   ├── pdf/meeting-pdf.ts        # PDF específico reuniones
│   ├── pdf/onboarding-pdf.ts     # PDF específico onboarding
│   ├── certificates/generator.ts # Generador de certificados
│   ├── toast.ts                  # Notificaciones toast
│   ├── academia-data.ts          # DEFAULT_COURSES y helpers academia
│   ├── onboarding-questions.ts   # Preguntas del checklist
│   └── usePagination.ts          # Hook paginación específico meetings
│
├── types/
│   └── index.ts                  # Tipos TypeScript (source of truth)
│
├── scripts/
│   ├── query-leads.js            # Consultar leads capturados
│   └── query-authorized-emails.js # Gestionar whitelist acceso
│
├── middleware.ts                 # Protección de rutas server-side
├── firestore.rules               # Reglas de seguridad Firestore
├── firestore.indexes.json        # 30 índices compuestos
└── next.config.js                # CSP, headers de seguridad
```

---

## 4. Variables de Entorno

Copiar `.env.example` a `.env.local` y completar:

```bash
# Firebase (cliente) — obtener en Firebase Console → Configuración del proyecto
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=compliance-a7928
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Producción: https://compliance-pro-indol.vercel.app

# Seguridad — generar con: openssl rand -hex 32
ENCRYPTION_KEY=        # AES-256 para datos sensibles en Firestore
SESSION_SECRET=        # HMAC-SHA256 para firmar cookies

# Firebase Admin SDK — para setCustomUserClaims() y cascade delete
# Obtener en Firebase Console → Cuentas de servicio → Generar clave privada
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@compliance-a7928.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

> ⚠️ **Nunca** usar prefijo `NEXT_PUBLIC_` para `ENCRYPTION_KEY`, `SESSION_SECRET`, `FIREBASE_PRIVATE_KEY`.

---

## 5. Arquitectura de Datos

### Colecciones Firestore (3NF)

Todos los documentos de nivel raíz tienen: `id`, `tenantId`, `createdAt`, `updatedAt`.

```
tenants/                        # Empresas cliente
  {tenantId}/
    name, rut, industry, city, region
    status: active|inactive|suspended
    plan: basic|professional|enterprise
    contactPerson, contactEmail, contactPhone

users/                          # Usuarios del sistema
  {uid}/
    email, name, role, tenantId
    role: super_admin|admin_client|user

authorized_emails/              # Whitelist de acceso
  {email}/
    role: super_admin|admin_client|user
    active: boolean
    tenantId?: string           # Para admin_client

meetings/                       # Reuniones de comité (Ley Karin)
  {meetingId}/
    tenantId, title, date, location
    status: scheduled|completed|cancelled
    attendees: string[]
    topics: string[]
    agreements: string[]

tasks/                          # Compromisos/tareas
  {taskId}/
    tenantId, title, description
    status: pending|in_progress|completed|overdue
    priority: high|medium|low
    dueDate, assignedTo, createdBy

trainings/                      # Capacitaciones (Ley 16.744)
  {trainingId}/
    tenantId, title, type
    status: scheduled|completed|cancelled
    participants: string[]
    date, duration, instructor

courses/                        # Cursos de la Academia
  {courseId}/
    tenantId, title, description
    category: penal|laboral|medioambiental|seguridad
    status: active|upcoming|completed
    totalParticipants, rating
    modules: (subcollection)

risks/                          # Registro de riesgos
  {riskId}/
    tenantId, title, description
    level: low|medium|high|critical
    category, probability, impact
    mitigationPlan, status

onboarding_checklists/          # Checklists de cumplimiento
  {checklistId}/
    tenantId, title, status
    items: ChecklistItem[]

compliance_snapshots/           # Historial de score (computed)
  {snapshotId}/
    tenantId, score, date
    breakdown: { penal, laboral, medioambiental, seguridad }

demo_requests/                  # Leads capturados en /solicitar-demo
  {requestId}/
    name, email, company, phone
    createdAt, status
```

### Enums principales (`types/index.ts`)

```typescript
UserRole: super_admin | admin_client | user
TenantStatus: active | inactive | suspended
MeetingStatus: scheduled | completed | cancelled
TaskStatus: pending | in_progress | completed | overdue
ComplianceCategory: penal | laboral | medioambiental | seguridad
Priority: high | medium | low
```

---

## 6. Autenticación y Autorización

### Flujo de Login

```
1. Usuario → clic "Iniciar con Google"
2. Firebase Auth → Google OAuth → Firebase token (idToken)
3. AuthContext → POST /api/auth/session { idToken }
4. server: adminAuth.verifyIdToken(idToken)
5. server: adminDb.collection('authorized_emails').doc(email).get()
   → Si no existe o active=false → 403
6. server: adminAuth.setCustomUserClaims(uid, { role, tenantId })
   → Inyecta role en el JWT (elimina reads futuros en Firestore rules)
7. server: createSignedSession(uid) → cookie HMAC-SHA256
8. Cookie __session seteada (httpOnly, secure, sameSite=lax)
9. AuthContext → redirige a /empresas
```

### Middleware (server-side)

`middleware.ts` protege `/dashboard`, `/empresas`, `/admin`:

```typescript
// Verifica cookie __session con HMAC-SHA256
// Si no existe → redirect a /login
// Si existe → NextResponse.next() con header X-Robots-Tag: noindex
```

### Firestore Rules

Las reglas usan **Custom Claims** para evitar reads extra:

```javascript
function getRole() {
  return request.auth.token.get('role', null);  // Del JWT — O(0) reads
}

function isSuperAdmin() {
  let role = getRole();
  if (role != null) return isAuthenticated() && role == 'super_admin';
  return isAuthenticated() && getUserData().role == 'super_admin'; // fallback
}
```

### Agregar un usuario nuevo

1. Ir a Firebase Console → Firestore → `authorized_emails`
2. Crear documento con ID = email del usuario
3. Campos: `role: "admin_client"`, `active: true`, `tenantId: "id-del-tenant"`

---

## 7. Servicios Firestore

**`lib/firestore-services.ts`** — Data Access Layer único para todos los queries.

```typescript
// Reuniones
MeetingService.list(tenantId)
MeetingService.listPaginated(tenantId, pageSize, lastDoc?, statusFilter?)
MeetingService.get(meetingId)
MeetingService.create(data)
MeetingService.update(meetingId, data)
MeetingService.delete(meetingId)
MeetingService.count(tenantId, status?)

// Compromisos
TaskService.list(tenantId)
TaskService.listPaginated(tenantId, pageSize, lastDoc?)
TaskService.stats(tenantId)   // { total, pending, inProgress, completed, overdue }

// Capacitaciones
TrainingService.list(tenantId)
TrainingService.stats(tenantId)   // { active, completed }

// Riesgos
RiskService.list(tenantId)
RiskService.listCritical(tenantId)

// Cumplimiento
ComplianceService.getHistory(tenantId, limit?)
ComplianceService.getLatest(tenantId)
ComplianceService.calculateScore(tenantId)

// Cursos
CourseService.list(tenantId)
CourseService.getModules(courseId)

// Dashboard (agrega múltiples servicios)
DashboardService.getStats(tenantId)

// Counters de empresa (COUNT aggregation — O(1))
TenantService.getCounters(tenantId)
// → { meetings, trainings, users, courses }
```

### Paginación

Usar `hooks/useFirestorePagination.ts` para listas grandes:

```typescript
const { items, loading, hasMore, loadMore, totalCount } = useFirestorePagination<Meeting>({
  collectionName: 'meetings',
  tenantId: selectedTenant.id,
  orderByField: 'createdAt',
  orderDirection: 'desc',
  pageSize: 10,
  extraConstraints: [where('status', '==', 'completed')],
});
```

---

## 8. API Routes

| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | `/api/auth/session` | Crear sesión HMAC desde idToken | Firebase token |
| POST | `/api/auth/logout` | Destruir cookie de sesión | - |
| POST | `/api/auth/demo` | Sesión modo demo (visitantes) | - |
| POST | `/api/contact` | Guardar lead en Firestore | - |
| DELETE | `/api/tenants/[tenantId]` | Cascade delete tenant | HMAC + super_admin |
| DELETE | `/api/meetings/[meetingId]` | Cascade delete reunión | HMAC |
| DELETE | `/api/courses/[courseId]` | Cascade delete curso | HMAC |

### Cascade Delete

`lib/cascade-delete.ts` borra en batches de 500 documentos (límite Firestore):

```typescript
// Borrar tenant y TODOS sus datos relacionados
await cascadeDeleteTenant(tenantId);
// Borra: meetings, tasks, trainings, risks, courses, users, checklists, snapshots
```

---

## 9. Contextos React

### AuthContext

```typescript
const { user, role, loading, signOut, isDemo } = useAuth();
// user: Firebase User | null
// role: 'super_admin' | 'admin_client' | 'user' | null
```

### TenantContext

```typescript
const { tenants, selectedTenant, selectTenant, createTenant, deleteTenant, loading } = useTenant();
// selectedTenant: Tenant | null — persiste en sessionStorage
```

### AcademiaContext

```typescript
const { courses, loading, addCourse, updateCourse, deleteCourse, addModule } = useAcademia();
// Fuente de datos: solo Firestore (localStorage eliminado en IM-05)
```

---

## 10. Rutas y Navegación

### Rutas Públicas (indexadas por SEO)

| Ruta | Descripción |
|------|-------------|
| `/` | Landing page con demo y pricing |
| `/solicitar-demo` | Formulario captación leads |
| `/privacidad` | Política de privacidad (Ley 19.628) |
| `/terminos` | Términos de servicio |

### Rutas Privadas (noindex, protegidas)

| Ruta | Descripción | Rol mínimo |
|------|-------------|-----------|
| `/empresas` | Selección de empresa | user |
| `/empresas/nueva` | Crear nueva empresa | super_admin |
| `/dashboard` | KPIs y resumen | user |
| `/dashboard/bitacora` | Reuniones comité | user |
| `/dashboard/bitacora/new` | Nueva reunión | admin_client |
| `/dashboard/academia` | Catálogo cursos | user |
| `/dashboard/academia/admin` | Gestión cursos | super_admin |
| `/dashboard/onboarding` | Checklists | admin_client |
| `/dashboard/reportes` | Generación PDF | admin_client |
| `/dashboard/admin` | Panel administración | super_admin |
| `/dashboard/config` | Configuración empresa | admin_client |

---

## 11. Seguridad

### Implementaciones Activas

| Medida | Archivo | Descripción |
|--------|---------|-------------|
| HMAC-SHA256 cookies | `lib/session.ts` | Cookie `__session` firmada con `SESSION_SECRET` |
| AES-256 field encryption | `lib/crypto.ts` | RUT, nombre, email enmascarados en display |
| CSP estricto | `next.config.js` | `unsafe-eval` solo en dev, `unsafe-inline` bloqueado en prod |
| Firestore Rules | `firestore.rules` | Multi-tenant isolation + Custom Claims |
| Cascade delete | `lib/cascade-delete.ts` | Admin SDK borra en batches, no deja huérfanos |
| Rate limiting | `app/api/contact/route.ts` | 10 req/min en memoria |
| noindex headers | `middleware.ts` | `X-Robots-Tag: noindex` en rutas privadas |
| Permissions Policy | `next.config.js` | `camera=(), microphone=(self), geolocation=()` |
| PDF sanitization | `lib/pdf-generator.ts` | `sanitizePdfText()` elimina control chars y emojis |

### Custom Claims (IM-10)

Al hacer login, `POST /api/auth/session` inyecta en el JWT:
```json
{ "role": "super_admin", "tenantId": "abc123" }
```

Las `firestore.rules` leen de `request.auth.token.role` → **cero reads extra** por request.

---

## 12. Marco Legal Chileno

| Ley | Módulo relacionado | Obligación clave |
|-----|--------------------|-----------------|
| **Ley 20.393** | Dashboard, Reportes | Programa de cumplimiento penal (lavado, soborno, financiamiento terrorismo) |
| **Ley 21.643 (Karin)** | Bitácora (reuniones) | Protocolo acoso laboral/sexual. Plazo: 30 días hábiles |
| **Ley 16.744** | Capacitaciones, Riesgos | Accidentes del trabajo. Comité paritario |
| **Ley 19.628** | Privacidad, AuthContext | Protección datos personales. Consentimiento explícito |
| **Ley 21.595** | Dashboard | Ley de delitos económicos (desde 01/09/2023) |
| **ISO 14001** | Riesgos, Onboarding | Gestión ambiental |

---

## 13. Deploy

### Comandos

```bash
# Desarrollo local
npm run dev

# Build producción (verificar antes de push)
npm run build

# Push a GitHub → Vercel auto-deploy
git push origin main

# Deployar reglas Firestore
firebase deploy --only firestore:rules --project compliance-a7928

# Deployar índices Firestore (30 índices compuestos)
firebase deploy --only firestore:indexes --project compliance-a7928
```

### Arquitectura de Deploy

```
GitHub main → Vercel (CI/CD automático)
                │
                ├── Next.js SSR/SSG
                ├── API Routes (Serverless Functions)
                └── Firebase
                      ├── Auth (Google OAuth)
                      ├── Firestore (datos)
                      └── Admin SDK (server-side)
```

### Variables en Vercel

Configurar en: Settings → Environment Variables

| Variable | Environments |
|----------|-------------|
| Todas las `NEXT_PUBLIC_*` | Production + Preview + Development |
| `ENCRYPTION_KEY` | Production + Preview |
| `SESSION_SECRET` | Production + Preview |
| `FIREBASE_CLIENT_EMAIL` | Production + Preview |
| `FIREBASE_PRIVATE_KEY` | Production + Preview |
| `NEXT_PUBLIC_APP_URL` | Production: `https://compliance-pro-indol.vercel.app` |

### Firebase CLI — Fix permisos si falla

```bash
chflags nouchg ~/.config/configstore/firebase-tools.json
firebase login --reauth
```

---

## 14. Pendientes y Roadmap

### Pendientes Inmediatos

| Prioridad | Tarea |
|-----------|-------|
| 🔴 Alta | `firebase deploy --only firestore:rules,indexes` |
| 🟡 Media | Agregar `NEXT_PUBLIC_APP_URL` en Vercel |
| 🟡 Media | Service account key para Custom Claims en Vercel (bloqueado por política de org — intentar desde [GCP Console](https://console.cloud.google.com/iam-admin/serviceaccounts?project=compliance-a7928)) |

### Roadmap Técnico

| Feature | Esfuerzo | Descripción |
|---------|----------|-------------|
| Real-time Firestore | 2h | Cambiar `getDocs` por `onSnapshot` en dashboard |
| Email notifications | 4h | Alertas de plazos Ley Karin vía Resend/SendGrid |
| Audit log UI | 3h | Tabla de eventos de auditoría (`lib/audit.ts` ya existe) |
| Export Excel | 2h | Exportar reuniones/tareas a .xlsx |
| 2FA | 4h | Firebase Auth MFA para roles admin |
| Custom domain | 1h | Apuntar dominio propio en Vercel |
| Stripe billing | 8h | Cobro por plan (basic/professional/enterprise) |

### Bugs Conocidos

| ID | Descripción | Workaround |
|----|-------------|-----------|
| BUG-03 | Puerto 3000 bloqueado por proceso zombie | `kill -9 $(lsof -ti:3000)` |

---

## Contacto del Proyecto

- **Proyecto:** Compliance Pro SaaS
- **Firebase Project ID:** `compliance-a7928`
- **Vercel URL:** [compliance-pro-indol.vercel.app](https://compliance-pro-indol.vercel.app)
- **Cuenta de servicio:** `firebase-adminsdk-fbsvc@compliance-a7928.iam.gserviceaccount.com`
- **Acceso admin:** `cristian.avila@geologgia.cl` (super_admin en `authorized_emails`)
