# 🎭 Casos de Uso y Actores del Sistema - Compliance Pro

Este documento define la interacción entre los usuarios (actores) y el sistema **Compliance Pro**, representando el alcance funcional detallado mediante diagramas y descripciones estructuradas de casos de uso.

---

## 👥 1. Identificación de Actores

El sistema reconoce tres actores principales, diferenciados por su rol en Firestore y sus permisos de seguridad (RBAC):

| Actor | Descripción | Rol Técnico |
| :--- | :--- | :--- |
| **Super Administrador (Socio / Consultor)** | Consultor experto de la firma **Ávila Elgueta**. Su función es configurar la plataforma para nuevos clientes, administrar el material académico global y supervisar a todas las organizaciones. | `super_admin` |
| **Administrador del Cliente (Oficial de Cumplimiento)** | Persona encargada del programa de prevención en la empresa cliente (ej: Romina Ulloa). Controla el estado local, sube evidencias, registra actas y supervisa a su personal. | `admin_client` |
| **Usuario / Empleado** | Trabajadores del cliente final. Su única interacción es con la sección de aprendizaje para realizar las capacitaciones obligatorias. | `user` |

---

## 📊 2. Diagrama de Casos de Uso (Mermaid)

Este diagrama representa visualmente los límites del sistema, los actores y las relaciones con los casos de uso principales.

```mermaid
graph TD
    %% Definición de Actores
    SA[👤 Super Admin <br> Ávila Elgueta]
    CA[👥 Client Admin <br> Oficial de Cumplimiento]
    U[🧑 Usuario <br> Empleado]

    subgraph "Límite del Sistema: Compliance Pro"
        %% Casos de Uso del Super Admin
        UC_ADMIN_TENANTS((UC-01: Administrar <br> Tenants/Empresas))
        UC_MANAGE_COURSES((UC-02: Gestionar <br> Cursos Globales))
        
        %% Casos de Uso del Client Admin
        UC_ONBOARDING((UC-03: Completar <br> Onboarding de Brechas))
        UC_BITACORA((UC-04: Registrar <br> Reunión de Bitácora))
        UC_NEXT_STEPS((UC-05: Realizar Seguimiento <br> de Compromisos))
        
        %% Casos de Uso del Empleado
        UC_TAKE_COURSE((UC-06: Tomar Curso <br> y Rendir Quiz))
        UC_CERTIFICATE((UC-08: Descargar <br> Certificado PDF))
        
        %% Casos de Uso compartidos / generales
        UC_REPORTES((UC-07: Generar <br> Reporte Mensual PDF))
    end

    %% Relaciones de Casos de Uso
    SA --> UC_ADMIN_TENANTS
    SA --> UC_MANAGE_COURSES
    SA --> UC_REPORTES

    CA --> UC_ONBOARDING
    CA --> UC_BITACORA
    CA --> UC_NEXT_STEPS
    CA --> UC_REPORTES

    U --> UC_TAKE_COURSE
    U --> UC_CERTIFICATE
```

---

## 📝 3. Descripción Detallada de los Casos de Uso

A continuación se documenta el flujo de eventos, precondiciones y postcondiciones de cada caso de uso:

### UC-01: Administrar Tenants (Empresas)
* **Actor Principal**: Super Administrador (`super_admin`)
* **Descripción**: Permite dar de alta a nuevos clientes en la plataforma SaaS, definir sus planes de suscripción y configurar sus accesos iniciales.
* **Precondiciones**: El Super Admin debe haberse autenticado de forma exitosa mediante Google OAuth y su correo debe estar en el listado `NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS`.
* **Flujo Principal**:
  1. El Super Admin ingresa a la sección de selección de empresas.
  2. Presiona el botón "+ Agregar Nueva Empresa".
  3. Completa los datos requeridos: Nombre de la Empresa, RUT, Industria, Empleados, Contacto y Plan de Suscripción.
  4. Presiona "Crear Empresa".
  5. El sistema genera el ID del Tenant en Firestore, crea las colecciones por defecto y establece la estructura correspondiente en Google Drive.
* **Postcondiciones**: El nuevo Tenant queda activo en Firestore y disponible en la pantalla de selección de empresas.

---

### UC-02: Gestionar Cursos Globales
* **Actor Principal**: Super Administrador (`super_admin`)
* **Descripción**: Permite subir nuevos cursos al catálogo de la academia, ingresar enlaces de Vimeo y configurar las preguntas del Quiz evaluador.
* **Precondiciones**: El Super Admin está autenticado en la plataforma.
* **Flujo Principal**:
  1. El Super Admin navega a la sección de administración de la Academia.
  2. Selecciona "Crear Nuevo Curso".
  3. Ingresa título, descripción, categoría (Penal, Laboral, etc.) y sube una portada.
  4. Agrega lecciones individuales indicando el orden, título y la URL de Vimeo correspondiente.
  5. Configura un Quiz para las lecciones agregando preguntas, opciones y seleccionando la alternativa correcta.
  6. Presiona "Publicar Curso".
* **Postcondiciones**: El curso se inserta en la colección `/courses` y se vuelve visible inmediatamente para todos los empleados de los Tenants autorizados.

---

### UC-03: Completar Onboarding de Brechas
* **Actor Principal**: Administrador del Cliente (`admin_client`)
* **Descripción**: Permite responder el checklist inicial de brechas legales de la empresa, asignar prioridades y adjuntar documentos que sirvan de evidencia de mitigación.
* **Precondiciones**: El Client Admin está autenticado y ha seleccionado la empresa correspondiente.
* **Flujo Principal**:
  1. El Client Admin navega al módulo de Onboarding desde el menú lateral.
  2. El sistema despliega el checklist clasificado por categorías de cumplimiento (Penal, Laboral, Ambiental, Seguridad).
  3. El Client Admin evalúa cada ítem seleccionando el estado (Cumple, No Cumple, Cumplimiento Parcial, Pendiente).
  4. En los ítems críticos, presiona "Subir Evidencia" y carga un documento PDF o imagen.
  5. El sistema procesa la carga en Firebase Storage y actualiza dinámicamente el **Score de Cumplimiento** en la base de datos y la interfaz.
* **Postcondiciones**: El checklist en `/onboarding_checklists` se actualiza y la barra de progreso general del Dashboard refleja el nuevo porcentaje.

---

### UC-04: Registrar Reunión de Bitácora
* **Actor Principal**: Administrador del Cliente (`admin_client`)
* **Descripción**: Registro formal y cronológico de las actas de reuniones quincenales del comité de cumplimiento.
* **Precondiciones**: Debe haberse realizado la reunión del comité.
* **Flujo Principal**:
  1. El Client Admin navega a la sección de **Bitácora** y presiona "Nueva Reunión".
  2. Completa los campos básicos: Título, fecha, hora, ubicación y duración.
  3. Selecciona a los asistentes de la lista de trabajadores de la empresa y marca su asistencia.
  4. Escribe los temas abordados y los acuerdos definidos.
  5. Agrega las tareas comprometidas asignando un responsable, fecha de vencimiento y prioridad.
  6. (Opcional) Sube el acta firmada o la grabación de audio del comité.
  7. Guarda el registro.
* **Postcondiciones**: La reunión queda insertada en `/meetings` y las tareas asociadas se agregan al gestor de compromisos.

---

### UC-05: Realizar Seguimiento de Compromisos (Next Steps)
* **Actor Principal**: Administrador del Cliente (`admin_client`) / Supervisor
* **Descripción**: Permite verificar el estado de avance de las tareas preventivas asignadas en el comité y marcarlas como completadas.
* **Precondiciones**: Deben existir tareas asignadas previamente en las actas de reunión.
* **Flujo Principal**:
  1. El usuario navega al gestor de compromisos (Task Tracker).
  2. El sistema muestra las tareas clasificadas por su estado (Pendiente, En Progreso, Completado, Vencido).
  3. El responsable o el administrador actualiza el estado de la tarea.
  4. Si la tarea requiere evidencia, se obliga al usuario a subir un documento de respaldo antes de marcarla como "Completada".
* **Postcondiciones**: Se actualiza el campo `status` de la tarea dentro de `/meetings` y el porcentaje global de tareas resueltas en el Dashboard.

---

### UC-06: Tomar Curso y Rendir Quiz
* **Actor Principal**: Usuario / Empleado (`user`)
* **Descripción**: Acceso a las capacitaciones corporativas obligatorias, reproducción del material multimedia y rendición de la evaluación final.
* **Precondiciones**: El empleado está matriculado en el curso y autenticado en la plataforma.
* **Flujo Principal**:
  1. El Empleado ingresa a la pestaña de **Academia**.
  2. Selecciona un curso asignado y presiona "Comenzar".
  3. El sistema carga el visor de clases con el reproductor de Vimeo.
  4. El Empleado ve la lección de forma íntegra. Al finalizar, el sistema registra el progreso de visualización.
  5. Al completar los videos, se habilita la sección de "Rendir Evaluación".
  6. El Empleado responde las preguntas de selección múltiple.
  7. Al enviar, el sistema calcula el puntaje final.
* **Postcondiciones**: Si el puntaje es mayor o igual al porcentaje de aprobación (ej: 80%), el curso se marca como aprobado en la colección `/enrollments`. En caso contrario, se le permite reintentar la evaluación.

---

### UC-07: Generar Reporte Mensual PDF
* **Actor Principal**: Administrador del Cliente (`admin_client`) / Super Administrador
* **Descripción**: Genera un archivo PDF ejecutivo consolidando todas las actividades y métricas de cumplimiento para presentarlo ante el directorio o auditores.
* **Precondiciones**: Debe existir información registrada de reuniones, capacitaciones y onboarding en el período seleccionado.
* **Flujo Principal**:
  1. El Administrador navega a la sección de **Reportes**.
  2. Selecciona el tipo de informe (Mensual/Trimestral/Anual) y el mes correspondiente.
  3. Selecciona las secciones que quiere incluir (Score, Reuniones, Tareas, Capacitaciones, Alertas).
  4. Presiona el botón "Generar Reporte PDF".
  5. El sistema carga de forma perezosa `jsPDF`, recopila la información de Firestore y compila un documento de 8 páginas formateadas con el diseño corporativo.
  6. El sistema sube una copia del PDF a la carpeta `/Reportes/` del cliente en Google Drive y descarga el archivo en el navegador del usuario.
* **Postcondiciones**: Se añade el registro del reporte a `/reports` con el enlace al archivo físico generado.

---

### UC-08: Descargar Certificado de Aprobación
* **Actor Principal**: Usuario / Empleado (`user`)
* **Descripción**: Descarga el diploma en formato PDF que acredita que el trabajador aprobó con éxito una capacitación legal específica.
* **Precondiciones**: El curso debe tener el estado completado (100% progreso y quiz aprobado) en `/enrollments`.
* **Flujo Principal**:
  1. El Empleado ingresa a la Academia y ve un curso completado.
  2. Se habilita el botón "Descargar Certificado".
  3. Al presionarlo, el cliente Next.js genera un PDF dinámico con el nombre del usuario, RUT del tenant, nombre del curso, duración en horas, firma digital del instructor de Ávila Elgueta y un código único de validación (Hash).
  4. El navegador descarga el archivo PDF de manera inmediata.
* **Postcondiciones**: El certificado se descarga en local y queda almacenado de forma permanente en Google Drive.
