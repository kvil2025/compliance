# 🗄️ Modelo de Base de Datos y Diagrama de Entidad-Relación (DER)

Este documento detalla la estructura lógica de los datos en **Compliance Pro**. Aunque la base de datos es **Cloud Firestore (NoSQL Document Store)**, los documentos se relacionan de manera lógica a través de llaves de referencia (`tenantId`, `userId`, `courseId`, etc.) para simular un esquema relacional que asegura el aislamiento multitenant.

---

## 📊 1. Diagrama de Entidad-Relación (ERD)

Este diagrama representa cómo se vinculan las colecciones en Firestore a través de sus identificadores relacionales.

```mermaid
erDiagram
    TENANTS ||--o{ USERS : "tiene (1:N)"
    TENANTS ||--|| ONBOARDING_CHECKLISTS : "posee (1:1)"
    TENANTS ||--o{ MEETINGS : "registra (1:N)"
    TENANTS ||--o{ REPORTS : "genera (1:N)"
    TENANTS ||--o{ TRAININGS : "ejecuta (1:N)"
    TENANTS ||--o{ CERTIFICATES : "emite (1:N)"

    USERS ||--o{ ENROLLMENTS : "cursa (1:N)"
    COURSES ||--o{ ENROLLMENTS : "se matricula en (1:N)"

    TRAININGS ||--o{ CERTIFICATES : "certifica (1:N)"
    USERS ||--o{ CERTIFICATES : "recibe (1:N)"

    MEETINGS ||--o{ NEXT_STEPS : "contiene (1:N - embedded)"
    MEETINGS ||--o{ ATTACHMENTS : "adjunta (1:N - embedded)"

    ENROLLMENTS ||--o{ LESSON_PROGRESS : "registra (1:N - embedded)"
    COURSES ||--o{ LESSONS : "contiene (1:N - embedded)"
    LESSONS ||--|| QUIZZES : "evalua (1:1 - embedded)"
```

---

## 🗂️ 2. Especificación de Colecciones (Esquema de Documentos)

A continuación se detallan los campos, tipos y relaciones lógicas de cada colección en Firestore:

### 1. `tenants` (Empresas Clientes)
Representa la entidad raíz para el aislamiento de datos (Multitenancy).
* **Colección**: `/tenants/{tenantId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `id` | `string` | ID único generado por Firestore | PK (Primary Key) |
| `name` | `string` | Nombre legal o de fantasía de la empresa | |
| `rut` | `string` | RUT de la empresa en Chile (ej: 76.543.210-K) | |
| `industry` | `string` | Rubro industrial de la empresa | |
| `contactPerson`| `string` | Nombre del contacto principal / Admin del cliente | |
| `contactEmail` | `string` | Correo electrónico de contacto principal | |
| `contactPhone` | `string` | Teléfono del contacto | |
| `driveRootFolderId` | `string` | ID de la carpeta raíz del Tenant en Google Drive | |
| `status` | `enum` | `'active' \| 'inactive' \| 'suspended'` | |
| `subscription` | `enum` | `'basic' \| 'professional' \| 'enterprise'` | |
| `createdAt` | `Timestamp` | Fecha de creación del tenant | |

---

### 2. `users` (Usuarios de la Plataforma)
Contiene la información de perfiles asociados a un Tenant y sus roles de acceso.
* **Colección**: `/users/{userId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `uid` | `string` | ID de usuario provisto por Firebase Auth | PK |
| `email` | `string` | Email principal del usuario (Google Account) | |
| `displayName` | `string` | Nombre y apellido del usuario | |
| `photoURL` | `string?` | URL del avatar provisto por Google Auth | |
| `role` | `enum` | `'super_admin' \| 'admin_client' \| 'user'` | |
| `tenantId` | `string` | ID del tenant al que pertenece el usuario | FK -> `tenants.id` |
| `createdAt` | `Timestamp` | Fecha de creación del registro | |
| `lastLogin` | `Timestamp` | Última fecha de login registrada | |

---

### 3. `onboarding_checklists` (Evaluación de Brechas)
Cada tenant tiene una única lista de verificación de cumplimiento de onboarding.
* **Colección**: `/onboarding_checklists/{checklistId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `id` | `string` | ID del checklist de onboarding | PK |
| `tenantId` | `string` | ID del tenant asociado | FK -> `tenants.id` (1:1) |
| `status` | `enum` | `'in_progress' \| 'completed' \| 'archived'` | |
| `completionPercentage` | `number` | Cálculo automático del porcentaje de avance | |
| `createdAt` | `Timestamp` | Fecha de creación | |
| `updatedAt` | `Timestamp` | Última actualización | |
| `items` | `array` | Arreglo de objetos `ChecklistItem` (ver abajo) | *Embedded Array* |

#### Objeto `ChecklistItem` (dentro del arreglo `items`)
```typescript
{
  id: string;
  category: 'penal' | 'laboral' | 'medioambiental' | 'seguridad';
  question: string;
  status: 'compliant' | 'non_compliant' | 'partial' | 'pending';
  priority: 'high' | 'medium' | 'low';
  evidence?: Evidence[]; // Arreglo de evidencias asociadas
  notes?: string;
}
```

---

### 4. `meetings` (Bitácora de Reuniones Quincenales)
Registro cronológico de reuniones de cumplimiento con actas y compromisos asociados.
* **Colección**: `/meetings/{meetingId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `id` | `string` | ID único de la reunión | PK |
| `tenantId` | `string` | ID del tenant dueño de la reunión | FK -> `tenants.id` |
| `createdBy` | `string` | ID del usuario que creó la reunión | FK -> `users.uid` |
| `title` | `string` | Título de la reunión | |
| `date` | `Timestamp` | Fecha programada/realizada | |
| `time` | `string` | Hora de la reunión (formato HH:MM) | |
| `location` | `string` | Ubicación física o link a videollamada | |
| `duration` | `number` | Duración en minutos | |
| `status` | `enum` | `'scheduled' \| 'completed' \| 'cancelled'` | |
| `createdAt` | `Timestamp` | Fecha de registro | |
| `updatedAt` | `Timestamp` | Última fecha de edición | |
| `attendees` | `array` | Arreglo de asistentes (ver `Attendee`) | *Embedded* |
| `topics` | `array` | Temas tratados (ver `Topic`) | *Embedded* |
| `agreements` | `array` | Acuerdos tomados (ver `Agreement`) | *Embedded* |
| `nextSteps` | `array` | Compromisos (ver `NextStep`) | *Embedded* |
| `attachments`| `array?` | Archivos adjuntos (actas firmadas, fotos) | *Embedded* |

#### Sub-Objetos Embedded (Reunión)
* **`Attendee`**: `{ id, name, email, role, attended: boolean }`
* **`Topic`**: `{ id, title, description, category? }`
* **`Agreement`**: `{ id, description, relatedTopic?, priority }`
* **`NextStep`**: `{ id, description, responsible, responsibleEmail?, dueDate: Timestamp, status: 'pending' | 'in_progress' | 'completed' | 'overdue', relatedAgreement? }`

---

### 5. `courses` (Cursos de la Academia)
Contenido educativo global disponible para los Tenants.
* **Colección**: `/courses/{courseId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `id` | `string` | ID único del curso | PK |
| `title` | `string` | Título del curso | |
| `description`| `string` | Descripción o temario | |
| `category` | `enum` | `'penal' \| 'laboral' \| 'medioambiental' \| 'seguridad'` | |
| `thumbnailUrl`| `string` | URL de la imagen de portada | |
| `duration` | `number` | Duración total estimada en minutos | |
| `isActive` | `boolean` | Indica si el curso está visible en la plataforma | |
| `lessons` | `array` | Arreglo de lecciones del curso (ver `Lesson`) | *Embedded* |

#### Objeto `Lesson` (dentro de `lessons`)
```typescript
{
  id: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string; // URL embebida de Vimeo
  duration: number; // minutos de la lección
  order: number; // orden de reproducción
  quiz?: Quiz; // Evaluación opcional
}
```
* **`Quiz`**: `{ id, lessonId, questions: QuizQuestion[], passingScore: number }`
* **`QuizQuestion`**: `{ id, question, options: string[], correctAnswer: number, explanation?: string }`

---

### 6. `enrollments` (Progreso Académico del Trabajador)
Registra las inscripciones, avances de lecciones, respuestas de exámenes y certificados obtenidos por un usuario en un curso.
* **Colección**: `/enrollments/{enrollmentId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `id` | `string` | ID de la matrícula | PK |
| `userId` | `string` | ID del trabajador cursando | FK -> `users.uid` |
| `courseId` | `string` | ID del curso matriculado | FK -> `courses.id` |
| `enrolledAt` | `Timestamp` | Fecha de inscripción | |
| `completedAt`| `Timestamp?`| Fecha de aprobación del curso (100% + quiz aprobado) | |
| `certificateUrl` | `string?` | URL al PDF del certificado | |
| `progress` | `array` | Progreso lección por lección (ver `LessonProgress`) | *Embedded* |

#### Objeto `LessonProgress` (dentro de `progress`)
```typescript
{
  lessonId: string;
  completed: boolean;
  completedAt?: Timestamp;
  quizScore?: number; // Porcentaje obtenido en la lección (si aplica)
  quizAttempts: number; // Número de intentos
}
```

---

### 7. `reports` (Historial de Reportes Ejecutivos)
Reportes mensuales, semestrales o anuales generados para auditar el cumplimiento del tenant.
* **Colección**: `/reports/{reportId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `id` | `string` | ID del reporte | PK |
| `tenantId` | `string` | ID del tenant dueño del reporte | FK -> `tenants.id` |
| `type` | `enum` | `'monthly' \| 'quarterly' \| 'annual' \| 'custom'` | |
| `period` | `object` | `{ startDate: Timestamp, endDate: Timestamp }` | |
| `generatedAt`| `Timestamp` | Fecha y hora de generación | |
| `generatedBy`| `string` | ID del consultor que generó el reporte | FK -> `users.uid` |
| `pdfUrl` | `string` | URL pública/privada de descarga del archivo | |
| `driveFileId`| `string?` | ID del archivo subido a Google Drive | |
| `data` | `map` | Objeto con la foto de datos del reporte (ver `ReportData`) | *Embedded map* |

---

### 8. `trainings` (Capacitaciones Presenciales / Híbridas)
Manejo complementario de capacitaciones no-síncronas (talleres presenciales, charlas obligatorias presenciales).
* **Colección**: `/trainings/{trainingId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `id` | `string` | ID de la capacitación | PK |
| `tenantId` | `string` | ID del tenant asociado | FK -> `tenants.id` |
| `title` | `string` | Título del taller | |
| `category` | `enum` | `'penal' \| 'laboral' \| 'medioambiental' \| 'seguridad'` | |
| `type` | `enum` | `'induction' \| 'refresher' \| 'specialized' \| 'workshop'` | |
| `modality` | `enum` | `'in_person' \| 'virtual' \| 'hybrid'` | |
| `startDate` | `Timestamp` | Fecha de inicio programada | |
| `status` | `enum` | `'scheduled' \| 'in_progress' \| 'completed' \| 'cancelled'` | |
| `participants`| `array` | Arreglo de participantes con estado de asistencia | *Embedded array* |

---

### 9. `certificates` (Registro de Certificados Emitidos)
Colección espejo para verificación pública de certificados de capacitaciones en vivo o presenciales.
* **Colección**: `/certificates/{certificateId}`

| Campo | Tipo | Descripción | Relación / Llave |
| :--- | :--- | :--- | :--- |
| `id` | `string` | ID único del certificado | PK |
| `trainingId` | `string` | ID del taller presencial (opcional) o del curso online | FK -> `trainings.id` / `courses.id` |
| `participantId` | `string` | ID del usuario certificado | FK -> `users.uid` |
| `tenantId` | `string` | ID del tenant | FK -> `tenants.id` |
| `certificateNumber` | `string` | Código correlativo de control (ej: AE-2026-0001) | |
| `verificationCode` | `string` | Hash único de validación (para terceros) | |
| `isValid` | `boolean` | Estado de vigencia del certificado | |

---

## 🔒 3. Reglas de Aislamiento en el Modelo NoSQL

1. **Aislamiento Multitenant**: En consultas de Firestore, toda consulta debe llevar el filtro `.where('tenantId', '==', tenantId)`. El middleware y las reglas de Firestore (`firestore.rules`) rechazarán cualquier petición que no coincida con el `tenantId` encriptado del usuario autenticado en la sesión (`request.auth.token.tenantId` o la colección de usuarios).
2. **Desnormalización de Datos**: Al ser NoSQL, los datos complejos y de poco volumen (como asistentes de reuniones, preguntas de exámenes o progreso de lecciones) se mantienen **embebidos** directamente dentro de sus documentos principales. Esto optimiza el número de lecturas en Firestore y asegura descargas atómicas consistentes.
