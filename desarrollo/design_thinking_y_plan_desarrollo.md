# 🧠 Proceso de Design Thinking y Plan de Desarrollo - Compliance Pro

Este documento sirve como hoja de ruta estratégica y metodológica para el desarrollo de los módulos core de la plataforma **Compliance Pro**, aplicando la metodología **Design Thinking** (Empatizar, Definir, Idear, Prototipar y Testear) para asegurar que el software responda exactamente a las necesidades de **Ávila Elgueta** y sus clientes.

A partir de ahora, todo el material estratégico, bitácoras de desarrollo, especificaciones y avances se centralizarán en esta carpeta `/desarrollo`.

---

## 🎨 1. Metodología Design Thinking Aplicada

```mermaid
graph TD
    A[1. Empatizar] --> B[2. Definir]
    B --> C[3. Idear]
    D[4. Prototipar] --> E[5. Testear]
    C --> D
    E -->|Iterar retroalimentación| A
```

### 👤 Paso 1: Empatizar (Entender a los Usuarios)
Identificamos a tres arquetipos clave en la plataforma con necesidades y dolores específicos:

| Arquetipo de Usuario | Rol Principal | Dolor o Frustración Actual | Qué busca en la Plataforma |
| :--- | :--- | :--- | :--- |
| **Socio / Consultor** (Ávila Elgueta) | `super_admin` | Inversión masiva de tiempo recopilando evidencias manuales y redactando reportes en Word para cada cliente. | Un dashboard consolidado, generación de informes automática e inspección rápida de brechas de cumplimiento. |
| **Administrador del Cliente** (Ej. Oficial de Cumplimiento) | `admin_client` | Falta de control sobre qué empleados han completado las capacitaciones legales. Riesgo de multas ante auditorías. | Checklist interactivo de brechas, alertas de vencimiento, seguimiento fácil de reuniones y tareas (Next Steps). |
| **Trabajador / Empleado** (Del cliente) | `user` | Las capacitaciones de cumplimiento suelen ser aburridas, largas y difíciles de consumir. | Cursos modulares en video corto, quizzes interactivos y obtención inmediata de certificados en PDF. |

---

### 📌 Paso 2: Definir (El Problema Central)
> *"Los oficiales de cumplimiento y consultores legales pierden más del 40% de su tiempo laboral en tareas administrativas de recolección de evidencias, redacción de reportes mensuales y control manual de capacitación, en lugar de enfocarse en mitigar riesgos reales de compliance penal y laboral."*

#### Retos de diseño a resolver:
1. **Centralización**: ¿Cómo evitar que las evidencias queden perdidas en chats de WhatsApp o correos personales?
2. **Interactividad**: ¿Cómo lograr que el onboarding de brechas de compliance deje de ser un archivo Excel confuso?
3. **Engagement**: ¿Cómo asegurar que los trabajadores completen y aprueben las lecciones sin fricción?
4. **Automatización**: ¿Cómo estructurar los reportes para que el sistema los compile y los guarde en Google Drive sin intervención humana?

---

### 💡 Paso 3: Idear (Propuestas de Solución)

Diseñamos una solución estructurada en **4 Módulos Core** conectados con una base de datos segura y el ecosistema de Google Workspace:

```
  ┌─────────────────────────────────────────────────────────────┐
  │                        COMPLIANCE PRO                       │
  └──────────────────────────────┬──────────────────────────────┘
                                 │
         ┌───────────────┬───────┴───────┬───────────────┐
         ▼               ▼               ▼               ▼
  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
  │ Onboarding  │ │  Bitácora   │ │  Academia   │ │  Reportes   │
  │ (Evaluación)│ │ (Reuniones) │ │ (e-Learning)│ │ (Aut. con   │
  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘
```

1. **Módulo de Onboarding (Evaluación Inicial)**: Un checklist categorizado (Penal, Laboral, etc.) con prioridades (Alta, Media, Baja), donde se sube la evidencia base y se calcula un **Score de Cumplimiento** dinámico.
2. **Módulo de Bitácora (Reuniones Quincenales)**: Registro cronológico de actas de reunión, acuerdos firmados, asistentes y tareas pendientes con responsables y fechas límite (Next Steps).
3. **Módulo de Academia (E-learning Corporativo)**: Catálogo de cursos por categorías con videos integrados de Vimeo, sistema de Quizzes reactivos y generación automatizada de Certificados PDF.
4. **Módulo de Reportes (Consolidación de Datos)**: Extracción mensual automatizada de los hitos de Bitácora y Academia para compilar un reporte ejecutivo cargado directamente en Google Drive.

---

### 🛠️ Paso 4: Prototipar (Arquitectura Funcional)

Para construir estos módulos, seguiremos las especificaciones del sistema de diseño premium (glassmorphism, gradientes, Outfit/Inter typography, responsive mobile-first) y la arquitectura de datos:

#### A. Flujo de Navegación del Dashboard
* El usuario inicia en la ruta `/dashboard`.
* En la barra lateral (Sidebar) accede a:
  * `/dashboard/onboarding`
  * `/dashboard/bitacora`
  * `/dashboard/academia`
  * `/dashboard/reportes`
  * `/dashboard/config` (Configuración de Tenant y variables)

#### B. Mockups de Componentes React a Desarrollar
* **Onboarding**: `ChecklistForm`, `ChecklistItem`, `EvidenceUpload`, `ComplianceScore` (gráfico circular/semicircular de progreso).
* **Bitácora**: `MeetingForm`, `MeetingList`, `MeetingDetail`, `TaskTracker` (listado Kanban o lista interactiva de tareas).
* **Academia**: `CourseCard`, `VideoPlayer` (wrapper de Vimeo SDK), `QuizForm` (validación de respuestas correctas), `CertificateViewer` (renderizador del PDF de jsPDF).
* **Reportes**: `ReportGenerator` (trigger manual de compilación), `ReportList` (historial de reportes del mes), `ReportPreview` (iframe o visor del reporte generado).

---

### 🧪 Paso 5: Testear (Garantía de Calidad)

Implementaremos un ciclo continuo de pruebas antes de cada entrega:
1. **Pruebas Unitarias (Vitest + React Testing Library)**:
   * Mocking del estado de autenticación (`AuthContext`).
   * Mocking del proveedor de clientes (`TenantContext`).
   * Validación de lógica de fechas y serializaciones en `AcademiaContext`.
2. **Protocolo en Staging**:
   * Despliegue de ramas de preview en Vercel para validación visual por parte de los socios.
   * Pruebas de carga de evidencias a Firebase Storage simulando conexiones móviles.
3. **Control de Reglas de Seguridad**:
   * Validar que un usuario de rol `user` no pueda acceder a `/dashboard/reportes` o modificar datos de `tenants` (RBAC).

---

## 📈 2. Plan de Desarrollo Detallado (Roadmap de Ejecución)

Dividiremos el desarrollo de los módulos core en 4 sprints lógicos. Cada sprint producirá su código fuente y sus correspondientes casos de prueba en la carpeta `__tests__`.

### 🏁 Sprint 1: Módulo de Onboarding (Evaluación de Brechas)
* [ ] **Creación del Page**: `/app/dashboard/onboarding/page.tsx`
* [ ] **Formulario Checklist**: Componentes interactivos para evaluar ítems clasificados en categorías (Penal, Laboral, Seguridad, Medioambiente).
* [ ] **Evidence Upload**: Integración de carga de documentos a Firebase Storage bajo una estructura organizada por Tenant.
* [ ] **Indicador de Score**: Gráficos interactivos de cumplimiento (usando `recharts` o componentes SVG nativos premium).
* [ ] **Pruebas Unitarias**: Validar cálculo de porcentaje de progreso y estado de los checklists en base al tenant activo.

### 📅 Sprint 2: Módulo de Bitácora (Reuniones y Compromisos)
* [ ] **Creación del Page**: `/app/dashboard/bitacora/page.tsx`
* [ ] **Agenda de Reuniones**: Formulario de creación de actas con soporte de asistentes (tags), temas tratados e hitos.
* [ ] **Next Steps Tracker**: Sistema de tareas asignadas con estados (pendiente, completado) y fechas límite.
* [ ] **Timeline Component**: Componente visual interactivo y animado con Framer Motion para ver el historial cronológico de reuniones.
* [ ] **Pruebas Unitarias**: Validar inserción y edición de reuniones y tareas en Firestore.

### 🎓 Sprint 3: Módulo de Academia (Cursos y Certificaciones)
* [ ] **Creación de Rutas**: `/app/dashboard/academia/page.tsx` y `/app/dashboard/academia/[courseId]/page.tsx`
* [ ] **Video Player**: Integración responsiva del reproductor de Vimeo que reporte eventos de finalización de video al backend.
* [ ] **Quiz Engine**: Formulario interactivo de preguntas tipo opción múltiple con lógica de aprobación (mínimo 80%).
* [ ] **PDF Certificate**: Implementación de la librería `jsPDF` con carga dinámica (lazy-load) para generar certificados oficiales personalizados descargables con firmas y códigos de verificación.
* [ ] **Pruebas Unitarias**: Pruebas de integración para `AcademiaContext` y validación de respuestas correctas en quizzes.

### 📊 Sprint 4: Módulo de Reportes y Automatizaciones
* [ ] **Creación del Page**: `/app/dashboard/reportes/page.tsx`
* [ ] **Report Compiler**: Algoritmo para consultar Firestore, extraer resúmenes de la Bitácora y Academia del mes correspondiente y estructurarlos.
* [ ] **Integración Google Drive / PDF**: Generación y guardado automático en el directorio del cliente en Google Drive.
* [ ] **Security Review**: Auditoría final de reglas de seguridad de Firestore (`firestore.rules`) y almacenamiento (`storage.rules`) para proteger la información confidencial de Ley 19.628.

---

## 📁 3. Organización de la Carpeta `/desarrollo`

Para mantener el orden de desarrollo e iteración, guardaremos todos nuestros planes e investigaciones aquí:
* `desarrollo/design_thinking_y_plan_desarrollo.md` 👈 (Este archivo - Hub Principal)
* `desarrollo/plan_sprint_onboarding.md` (Para la planeación detallada del primer sprint)
* `desarrollo/plan_sprint_bitacora.md`
* `desarrollo/plan_sprint_academia.md`
* `desarrollo/plan_sprint_reportes.md`
* `desarrollo/notas_arquitectura_firebase.md` (Análisis de colecciones, reglas y estructuras del storage)

---
*Documento creado bajo el rol de desarrollador experto de Compliance Pro. ¡Listo para comenzar el Sprint 1!*
