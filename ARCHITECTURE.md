# Compliance Pro - Arquitectura del Sistema

## 📋 Índice

1. [Visión General](#visión-general)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Arquitectura de Datos](#arquitectura-de-datos)
4. [Módulos del Sistema](#módulos-del-sistema)
5. [Seguridad y Cumplimiento](#seguridad-y-cumplimiento)
6. [Flujos de Trabajo](#flujos-de-trabajo)
7. [Próximos Pasos](#próximos-pasos)

## 🎯 Visión General

Compliance Pro es una plataforma SaaS multitenant para la gestión de cumplimiento penal y laboral, diseñada específicamente para Ávila Elgueta.

### Objetivos Principales

- ✅ Gestión multitenant (múltiples clientes)
- 📋 Automatización de evaluaciones de cumplimiento
- 🎓 Sistema de capacitación e-learning
- 📊 Generación automática de reportes
- 🔒 Cumplimiento estricto de normativas (Ley 19.628)

## 🛠️ Stack Tecnológico

### Frontend

- **Framework**: Next.js 14 (App Router)
- **UI**: React 18 + TypeScript
- **Styling**: Tailwind CSS + Stitch Design System
- **Animaciones**: Framer Motion
- **Gráficos**: Recharts
- **Forms**: React Hook Form + Zod

### Backend

- **BaaS**: Firebase
  - Authentication (Google OAuth 2.0)
  - Firestore (Base de datos)
  - Storage (Archivos)
  - Functions (Serverless)

### Integraciones

- **Google Workspace**
  - Drive API (Almacenamiento de evidencias)
  - Docs API (Templates de reportes)
  - Identity Service (SSO)
- **Vimeo API** (Videos de capacitación)
- **jsPDF** (Generación de certificados)

## 🗄️ Arquitectura de Datos

### Colecciones Firestore

#### 1. `users`

```typescript
{
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'super_admin' | 'admin_client' | 'user';
  tenantId: string;
  createdAt: Timestamp;
  lastLogin: Timestamp;
}
```

#### 2. `tenants` (Clientes)

```typescript
{
  id: string;
  name: string;
  rut: string;
  industry: string;
  contactPerson: string;
  contactEmail: string;
  driveRootFolderId: string;
  status: 'active' | 'inactive' | 'suspended';
  subscription: 'basic' | 'professional' | 'enterprise';
  createdAt: Timestamp;
}
```

#### 3. `onboarding_checklists`

```typescript
{
  id: string;
  tenantId: string;
  items: ChecklistItem[];
  completionPercentage: number;
  status: 'in_progress' | 'completed' | 'archived';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### 4. `meetings` (Bitácora)

```typescript
{
  id: string;
  tenantId: string;
  title: string;
  date: Timestamp;
  attendees: string[];
  topics: string[];
  agreements: string[];
  evidence: Evidence[];
  nextSteps: NextStep[];
  createdBy: string;
}
```

#### 5. `courses` (Academia)

```typescript
{
  id: string;
  title: string;
  description: string;
  category: 'penal' | 'laboral' | 'medioambiental' | 'seguridad';
  lessons: Lesson[];
  duration: number;
  isActive: boolean;
}
```

#### 6. `enrollments`

```typescript
{
  id: string;
  userId: string;
  courseId: string;
  progress: LessonProgress[];
  completedAt?: Timestamp;
  certificateUrl?: string;
}
```

#### 7. `reports`

```typescript
{
  id: string;
  tenantId: string;
  type: 'monthly' | 'quarterly' | 'annual';
  period: { startDate: Timestamp; endDate: Timestamp };
  pdfUrl: string;
  driveFileId: string;
  generatedAt: Timestamp;
}
```

### Google Drive Structure

```
📁 Compliance Pro Root/
├── 📁 [Tenant Name]/
│   ├── 📁 Onboarding/
│   │   └── 📄 evidencias_*.pdf
│   ├── 📁 Bitacora/
│   │   ├── 📁 2026/
│   │   │   ├── 📁 Enero/
│   │   │   └── 📁 Febrero/
│   ├── 📁 Reportes/
│   │   └── 📄 informe_mensual_*.pdf
│   └── 📁 Certificados/
│       └── 📄 certificado_*.pdf
```

## 📦 Módulos del Sistema

### 1. Módulo Onboarding

**Ruta**: `/dashboard/onboarding`

**Funcionalidades**:

- Checklist inteligente de brechas de cumplimiento
- Categorización por tipo (Penal, Laboral, Medioambiental, Seguridad)
- Priorización de items (Alta, Media, Baja)
- Carga de evidencias por item
- Cálculo automático de % de cumplimiento
- Exportación a PDF

**Componentes**:

- `ChecklistForm.tsx` - Formulario de evaluación
- `ChecklistItem.tsx` - Item individual
- `EvidenceUpload.tsx` - Carga de archivos
- `ComplianceScore.tsx` - Visualización de score

### 2. Módulo Bitácora

**Ruta**: `/dashboard/bitacora`

**Funcionalidades**:

- Registro de reuniones quincenales
- Gestión de asistentes
- Temas tratados y acuerdos
- Carga de evidencias (actas, fotos, documentos)
- Seguimiento de tareas (Next Steps)
- Timeline de reuniones

**Componentes**:

- `MeetingForm.tsx` - Formulario de reunión
- `MeetingList.tsx` - Lista de reuniones
- `MeetingDetail.tsx` - Detalle de reunión
- `TaskTracker.tsx` - Seguimiento de tareas

### 3. Módulo Academia

**Ruta**: `/dashboard/academia`

**Funcionalidades**:

- Catálogo de cursos por categoría
- Reproductor de video (Vimeo embebido)
- Sistema de evaluación (Quiz)
- Tracking de progreso
- Generación de certificados PDF
- Historial de capacitaciones

**Componentes**:

- `CourseList.tsx` - Catálogo de cursos
- `CourseDetail.tsx` - Detalle del curso
- `VideoPlayer.tsx` - Reproductor Vimeo
- `Quiz.tsx` - Sistema de evaluación
- `Certificate.tsx` - Generador de certificados

### 4. Módulo Reporting

**Ruta**: `/dashboard/reportes`

**Funcionalidades**:

- Generación automática mensual (día 28)
- Recopilación de datos de Bitácora y Academia
- Templates personalizables (Google Docs)
- Exportación a PDF
- Almacenamiento en Google Drive
- Envío por email a stakeholders

**Componentes**:

- `ReportGenerator.tsx` - Generador de reportes
- `ReportTemplate.tsx` - Template personalizable
- `ReportList.tsx` - Historial de reportes
- `ReportPreview.tsx` - Vista previa

## 🔒 Seguridad y Cumplimiento

### Autenticación

- **Google OAuth 2.0** (Single Sign-On)
- **Whitelist de emails** autorizados
- **Roles y permisos** (RBAC)
  - `super_admin`: Socios (acceso total)
  - `admin_client`: Ej. Romina Ulloa (gestión de su tenant)
  - `user`: Trabajadores (solo Academia)

### Encriptación

- **TLS 1.3** para datos en tránsito
- **AES-256** para datos en reposo (Firebase)
- **Encriptación de carpetas** en Google Drive

### Auditoría

- **Logs de todas las acciones** en Firestore
- **Timestamp de modificaciones**
- **Tracking de quién modificó qué**
- **Historial de versiones** de documentos

### Cumplimiento Normativo

- ✅ **Ley 19.628** (Protección de la vida privada)
- ✅ **GDPR-ready** (buenas prácticas)
- ✅ **Consentimiento explícito** para datos personales
- ✅ **Derecho al olvido** (eliminación de datos)

## ⚙️ Flujos de Trabajo

### Flujo A: Certificación de Capacitación

```mermaid
graph LR
    A[Usuario completa curso] --> B[Realiza Quiz]
    B --> C{Aprueba?}
    C -->|Sí| D[Generar PDF Certificado]
    D --> E[Guardar en Drive]
    E --> F[Actualizar Firestore]
    F --> G[Notificar Admin]
    C -->|No| H[Permitir reintento]
```

**Implementación**:

1. Usuario completa todas las lecciones
2. Sistema valida progreso (100%)
3. Usuario realiza quiz final
4. Si score >= passingScore:
   - Generar certificado PDF (jsPDF)
   - Subir a Google Drive (`/Certificados/`)
   - Actualizar `enrollments` con `certificateUrl`
   - Enviar notificación al admin del tenant

### Flujo B: Informe Mensual Automático

```mermaid
graph LR
    A[Día 28 del mes] --> B[Cloud Function trigger]
    B --> C[Recopilar datos Bitácora]
    C --> D[Recopilar datos Academia]
    D --> E[Generar borrador con IA]
    E --> F[Crear PDF desde template]
    F --> G[Guardar en Drive]
    G --> H[Notificar socios]
```

**Implementación**:

1. **Cloud Function** programada (cron: `0 0 28 * *`)
2. Query Firestore:
   - Meetings del mes actual
   - Enrollments completados del mes
   - Métricas de cumplimiento
3. **Opcional**: Usar Gemini API para redactar resumen
4. Rellenar template de Google Docs
5. Exportar a PDF
6. Subir a Drive (`/Reportes/`)
7. Enviar email a socios con link

## 📝 Próximos Pasos

### Fase 1: Configuración (Actual)

- [x] Setup del proyecto Next.js
- [x] Configuración de Firebase
- [x] Sistema de diseño (Tailwind + Stitch)
- [x] Autenticación Google OAuth
- [x] Layout del Dashboard
- [ ] Configurar Firebase Project en consola
- [ ] Habilitar Google Drive API
- [ ] Configurar OAuth Consent Screen

### Fase 2: Módulos Core

- [ ] Implementar Módulo Onboarding
- [ ] Implementar Módulo Bitácora
- [ ] Implementar Módulo Academia
- [ ] Implementar Módulo Reporting

### Fase 3: Integraciones

- [ ] Integración Google Drive API
- [ ] Integración Vimeo API
- [ ] Generación de PDFs (jsPDF)
- [ ] Templates de Google Docs

### Fase 4: Automatización

- [ ] Cloud Functions para reportes
- [ ] Sistema de notificaciones
- [ ] Emails automáticos
- [ ] Cron jobs

### Fase 5: Testing y Deploy

- [ ] Testing de seguridad
- [ ] Testing de flujos completos
- [ ] Deploy a Firebase Hosting
- [ ] Configuración de dominio personalizado

## 🚀 Comandos Útiles

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build

# Deploy a Firebase
firebase deploy

# Logs de Cloud Functions
firebase functions:log
```

## 📞 Contacto

**Ávila Elgueta**  
Plataforma desarrollada para gestión de cumplimiento normativo

---

*Última actualización: Febrero 2026*
