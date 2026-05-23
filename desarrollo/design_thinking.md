# 🎨 Metodología Design Thinking - Compliance Pro
## 🎯 Definición del Propósito, Alcance y Límites del Sistema

Este documento describe la base conceptual del desarrollo de **Compliance Pro**, estructurando el **¿Por qué?**, **¿Para qué?**, **Lo que DEBE hacer** y **Lo que NO DEBE hacer** el sistema, aplicando principios de diseño centrado en el usuario (Design Thinking).

---

## 📌 1. ¿POR QUÉ? (La Motivación y Necesidad de Fondo)

La creación de **Compliance Pro** responde a problemáticas reales y críticas que enfrentan las empresas y la consultora **Ávila Elgueta** en el ámbito del cumplimiento normativo:

* **Endurecimiento de las Leyes**: En Chile y Latinoamérica, regulaciones como la **Ley N° 20.393** (Responsabilidad Penal de las Personas Jurídicas), la **Ley N° 21.643 (Ley Karin)** sobre acoso laboral, y la **Ley N° 19.628** (Protección de la Vida Privada) obligan a las empresas a tener programas activos y comprobables de prevención de delitos y cumplimiento laboral.
* **Fragilidad del Método Tradicional**: El cumplimiento se gestiona habitualmente de forma caótica: planillas Excel desactualizadas, correos electrónicos dispersos, contratos firmados a mano escaneados de forma deficiente y manuales en PDF que los empleados nunca leen.
* **Inexistencia de una "Estela de Evidencia"**: Ante una fiscalización judicial o administrativa, si la empresa no puede demostrar de forma rápida e irrefutable que capacitó a su personal y que realizó reuniones periódicas de control, se expone a multas millonarias, clausuras o disolución de la persona jurídica.
* **Sobrecarga Administrativa**: El equipo de consultores de Ávila Elgueta gasta más del 40% de su tiempo redactando manualmente informes de cumplimiento individuales y persiguiendo a los clientes para que completen sus tareas de onboarding, reduciendo su capacidad de escala empresarial.

---

## 🚀 2. ¿PARA QUÉ? (Los Objetivos y Resultados Buscados)

El sistema se desarrolla con metas claras de automatización, mitigación de riesgos y eficiencia operativa:

* **Demostrar "Debida Diligencia" (Due Diligence)**: Proporcionar una plataforma auditable que sirva como escudo legal ante tribunales y reguladores, registrando con fecha, firma digital e ID de usuario cada reunión, curso completado y evidencia de mitigación de brechas.
* **Optimizar y Escalar el Negocio de Asesoría**: Permitir que los consultores de Ávila Elgueta administren decenas de clientes simultáneamente en un único panel centralizado (`super_admin`), automatizando la generación de reportes ejecutivos mensuales el día 28 de cada mes.
* **Garantizar el Aprendizaje Efectivo de los Empleados**: Crear una academia digital interactiva (`user`) que no solo reproduzca material didáctico, sino que valide el entendimiento del empleado mediante quizzes aleatorios y emita certificaciones PDF descargables.
* **Fomentar el Cumplimiento Proactivo del Cliente**: Entregar a los gerentes de las empresas clientes (`admin_client`) un checklist dinámico y transparente con prioridades (Alta, Media, Baja), obligándolos a subir evidencias directamente a la plataforma.

---

## ✅ 3. ¿QUÉ DEBE HACER EL SISTEMA? (Requerimientos Core)

El sistema debe operar de manera óptima bajo los siguientes pilares de funcionalidad:

### A. Gestión Multitenant Estricta
* **Aislamiento Total**: Debe separar los datos y archivos de cada empresa (Tenant) mediante reglas lógicas en Firestore y Firebase Storage.
* **Control de Roles (RBAC)**:
  * `super_admin`: Acceso total para socios y consultores de Ávila Elgueta (gestión de múltiples tenants, cursos globales y auditoría).
  * `admin_client`: Administración de su propia empresa (gestión de usuarios locales, carga de evidencias de onboarding, bitácora de reuniones y reportes).
  * `user`: Acceso simplificado exclusivo a la **Academia** (ver cursos asignados, rendir quizzes y descargar sus certificados).

### B. Módulo de Onboarding (Evaluación Inicial de Brechas)
* Debe desplegar un listado interactivo de ítems de cumplimiento agrupados por categorías (Penal, Laboral, Medioambiente, Seguridad).
* Debe permitir asignar prioridades a cada brecha detectada y registrar el porcentaje general de avance con gráficos de progreso en tiempo real.
* Debe soportar la carga directa de archivos adjuntos (documentos, políticas, actas) a carpetas dedicadas.

### C. Módulo de Bitácora (Reuniones Quincenales de Seguimiento)
* Debe permitir el registro de actas de reunión quincenales, incluyendo: fecha, asistentes whitelistados, temas discutidos y acuerdos tomados.
* Debe contar con un gestor de compromisos (**Next Steps**) con fechas de vencimiento y responsables individuales asignados.
* Debe renderizar una línea de tiempo (Timeline) visual para auditar el histórico de reuniones.

### D. Módulo de Academia (E-learning de Prevención)
* Debe integrar reproducciones de vídeo estables a través del player de Vimeo (controlando que el usuario vea el contenido de forma completa).
* Debe evaluar al alumno mediante un sistema de quizzes con retroalimentación inmediata, requiriendo un puntaje mínimo de aprobación (ej. 80%).
* Debe generar certificados personalizados en PDF utilizando `jsPDF` con carga perezosa (`lazy loading`) para optimizar el bundle.

### E. Módulo de Reportes (Consolidación Mensual)
* Debe compilar automáticamente las estadísticas del mes en curso reuniendo datos de Onboarding, Bitácora (reuniones y tareas pendientes) y Academia (progreso de cursos).
* Debe subir automáticamente los reportes firmados a la estructura correspondiente en **Google Drive** y permitir su envío vía email a los directivos.

---

## ❌ 4. ¿QUÉ NO DEBE HACER EL SISTEMA? (Restricciones y Límites)

Para garantizar la seguridad, el rendimiento y la viabilidad del proyecto, se imponen las siguientes fronteras que el software **bajo ninguna circunstancia** debe cruzar:

### A. Seguridad y Privacidad (Crítico para Ley 19.628)
* 🔴 **NO debe permitir fugas de datos inter-tenant**: Un usuario de la "Empresa A" jamás debe poder visualizar colecciones de base de datos, documentos adjuntos, nombres de empleados o reportes de la "Empresa B".
* 🔴 **NO debe almacenar archivos de evidencia en rutas públicas**: Toda evidencia cargada al almacenamiento debe estar resguardada por reglas de Firebase Storage que restrinjan el acceso de lectura y escritura únicamente a usuarios autenticados del respectivo Tenant.
* 🔴 **NO debe tener reglas abiertas en producción**: No se deben implementar reglas en Firestore del tipo `allow read, write: if true`.
* 🔴 **NO debe procesar ni exponer datos personales sensibles innecesarios**: En cumplimiento con la Ley 19.628, el sistema no debe almacenar datos como sueldos, historiales médicos detallados u opiniones políticas de los trabajadores.

### B. Arquitectura y Rendimiento
* 🔴 **NO debe forzar la carga pesada en el bundle inicial**: Librerías de generación y renderizado de archivos pesados (como `jsPDF`) no deben importarse de forma estática en la carga principal de la aplicación.
* 🔴 **NO debe confiar el control de accesos al cliente frontend**: La redirección del lado del cliente en React es solo para UX. La protección real de las rutas de la base de datos y de la API debe ocurrir en el backend/middleware y a través de reglas de seguridad en Firestore.
* 🔴 **NO debe hardcodear credenciales en el código fuente**: Correos electrónicos de Super Admins, llaves secretas de APIs (Vimeo, Google Drive) o variables de inicialización sensibles no deben ser visibles en el bundle compilado expuesto al navegador.

### C. Lógica de Negocio y Operación
* 🔴 **NO debe permitir "saltarse" el flujo de aprobación**: Los usuarios con rol `user` no deben poder autogenerar certificados ni marcar videos como "vistos" manipulando el estado del frontend de forma manual o inyectando scripts en consola. Las validaciones de progreso deben ser contrastadas en el servidor/Firestore.
* 🔴 **NO debe gestionar pasarelas de pago directamente (Out of Scope)**: El sistema actual no incluye la suscripción autogestionada con transacciones bancarias (Stripe, Webpay). La activación, suspensión o cambio de plan de los Tenants se realiza administrativamente desde la consola de Firestore por Ávila Elgueta.
* 🔴 **NO debe enviar correos electrónicos sin verificar previamente el estado de autorización**: No se enviarán notificaciones ni alertas a correos que no pertenezcan al dominio autorizado del tenant respectivo, para evitar SPAM y phishing accidental.

---

## 🛠️ 5. Resumen Visual de Directrices

```
  ┌─────────────────────────────────────────────────────────────┐
  │                      DIRECTRICES DE DISEÑO                  │
  └──────────────────────────────┬──────────────────────────────┘
                                 │
         ┌───────────────────────┴───────────────────────┐
         ▼                                               ▼
  ╔═════════════════════════════╗                 ╔═════════════════════════════╗
  ║    LO QUE SÍ DEBE HACER     ║                 ║    LO QUE NO DEBE HACER     ║
  ╠═════════════════════════════╣                 ╠═════════════════════════════╣
  ║ ✔ Separar Tenants al 100%   ║                 ║ ✘ Filtrar datos inter-tenant║
  ║ ✔ Validar roles de usuario  ║                 ║ ✘ Hardcodear tokens/emails  ║
  ║ ✔ Registrar logs y auditorías║                ║ ✘ Guardar archivos públicos ║
  ║ ✔ Cargar JS de forma perezosa║                 ║ ✘ Permitir bypass de videos ║
  ║ ✔ Generar PDF bajo demanda  ║                 ║ ✘ Integrar pagos automáticos║
  ╚═════════════════════════════╝                 ╚═════════════════════════════╝
```

---
*Este documento de diseño ha sido consolidado en `/desarrollo/design_thinking.md` para regir el comportamiento de desarrollo de todos los componentes futuros.*
