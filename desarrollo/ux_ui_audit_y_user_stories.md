# 🎨 Auditoría de UI, Lineamientos de UX e Historias de Usuario (User Stories)

Este documento consolida la auditoría técnica detallada de la interfaz de usuario (UI), las directrices de experiencia de usuario (UX) y las Historias de Usuario (User Stories) redactadas bajo el estándar de desarrollo ágil para **Compliance Pro** (Ávila Elgueta Compliance & Legal). Su objetivo es unificar los criterios visuales, de usabilidad y de comportamiento funcional en el desarrollo de la plataforma SaaS.

---

## 🔍 1. Auditoría Técnica de la Interfaz de Usuario (UI Audit)

Evaluación del estado actual de los módulos de la aplicación basándose en los archivos implementados en el código de Next.js 14.

### A. Landing Page (`app/page.tsx`)
* **Puntos Fuertes (Aciertos de Diseño)**:
  * **Afecto Visual Premium**: La combinación de gradientes radiales oscuros (`#0A1628` a `#0D1B36`), mallas animadas de color naranja (`#E8461E`) y las partículas flotantes en el fondo crean una atmósfera inmersiva y de alto nivel corporativo.
  * **Interactividad Fluida**: Los contadores numéricos animados mediante `IntersectionObserver` y la animación continua de las normativas cubiertas captan inmediatamente la atención del usuario.
  * **Consistencia de Marca**: Implementación perfecta de los colores corporativos: azul marino Elgueta (`#1B2B4B`) y naranja de acento (`#E8461E`).
* **Áreas de Mejora / Deuda Técnica**:
  * **Rendimiento Gráfico en Móvil**: La animación de partículas y los gradientes pesados sobrepuestos pueden causar retrasos (lag) de renderizado en dispositivos móviles de gama baja. Se recomienda pausar o reducir las partículas usando media-queries de Tailwind (`motion-reduce:hidden`).
  * **SEO y Accesibilidad**: Falta especificar atributos descriptivos en elementos gráficos y leyendas de accesibilidad (`aria-label`) en los botones de "Comenzar Ahora" y "Solicitar Demo". Los iconos de Lucide no tienen títulos alternativos de accesibilidad para lectores de pantalla.

### B. Portal de Autenticación (`app/login/page.tsx`)
* **Puntos Fuertes (Aciertos de Diseño)**:
  * **Estructura Split-Screen**: La división 50/50 en pantallas grandes da peso visual al logo corporativo a la izquierda, mientras que el formulario de la derecha mantiene una estructura clara y directa.
  * **Manejo de Errores Dinámicos**: Uso acertado de `AnimatePresence` de Framer Motion para entradas y salidas suaves de mensajes de error de autorización.
  * **Acceso Demo Seguro**: La inclusión del modal de captación de clientes potenciales (`DemoLeadModal`) permite proteger la base de datos de producción mientras atrae leads.
* **Áreas de Mejora / Deuda Técnica**:
  * **Contraste de Botón Google**: El botón de iniciar sesión con Google utiliza texto de color `slate-900` sobre borde `slate-200`. Al inhabilitarse (`disabled`), el spinner es de color primario pero el fondo y texto no cambian lo suficiente, lo que dificulta saber si la petición se está procesando en conexiones lentas.
  * **Manejo de Foco de Teclado**: No se especifica el orden de tabulación (`tabIndex`) entre el botón de volver al inicio, iniciar sesión y el botón del Demo.

### C. Selector de Empresas (`app/empresas/page.tsx`)
* **Puntos Fuertes (Aciertos de Diseño)**:
  * **Dashboard de Control Inicial**: La visualización de métricas consolidadas (Total de Empresas, Activas y Score de Cumplimiento Promedio) proporciona un excelente resumen para perfiles directivos y consultores.
  * **Filtros Flexibles**: La barra de búsqueda reactiva y los filtros de estado ("Todas", "Activas", "Inactivas") simplifican la navegación en bases de datos con múltiples clientes.
  * **Diferenciación Industrial**: El mapeo de iconos dinámicos (`HardHat` para Construcción, `Factory` para Minería, etc.) añade un plus visual personalizado para cada empresa.
* **Áreas de Mejora / Deuda Técnica**:
  * **Paginación / Carga Infinita**: Si la base de datos crece por encima de las 20 empresas, la renderización directa de todas las tarjetas puede saturar el viewport y ralentizar la respuesta de búsqueda del cliente.
  * **Estabilidad Visual**: Las barras de progreso del score de cumplimiento cargan inmediatamente al renderizar la tarjeta en lugar de usar un retraso suave de transición de ancho (`transition-all duration-700`).

### D. Layout y Panel del Dashboard (`app/dashboard/layout.tsx` y `app/dashboard/page.tsx`)
* **Puntos Fuertes (Aciertos de Diseño)**:
  * **Estructura Multitenant Segura**: La redirección automática a `/empresas` en caso de no tener un tenant seleccionado en el contexto (`useTenant`) garantiza la integridad de los datos.
  * **Visualización Avanzada con Recharts**: La combinación del gráfico de área para la tendencia histórica y el gráfico de donut para la distribución por categorías entrega información analítica en segundos.
  * **Retroalimentación Crítica**: La tarjeta de alertas críticas destaca visualmente los riesgos abiertos, ordenados por prioridad de impacto legal.
* **Áreas de Mejora / Deuda Técnica**:
  * **Hydration Shift en F5 (Flicker)**: Al refrescar el Dashboard, la interfaz muestra brevemente el estado inicial sin datos (pantalla blanca de carga con spinner y luego el selector) debido a la lectura asíncrona de las cookies de sesión y el almacenamiento local.
  * **Contraste de Texto Secundario**: El uso de clases como `text-slate-400` y `text-slate-500` sobre fondos grises o translúcidos de tarjetas no cumple con el estándar de accesibilidad contrastante de la WCAG (mínimo 4.5:1 para texto normal).

---

## 🧭 2. Lineamientos de Experiencia de Usuario (UX Guidelines)

Principios de diseño de interacción obligatorios para todos los componentes de la plataforma Compliance Pro:

### A. Regla de los 3 Clics
Cualquier acción crítica o descarga de información clave debe estar a una distancia máxima de **3 interacciones (clics/taps)** desde la página de inicio del Dashboard:
1. **Auditoría de Brechas**: *Dashboard → Menú Onboarding (1) → Guardar Respuesta (2)*.
2. **Registro de Acta**: *Dashboard → Acciones Rápidas: Grabar Reunión (1) → Iniciar Micrófono (2) → Guardar Acta (3)*.
3. **Descarga de Diploma**: *Dashboard → Menú Academia (1) → Curso Completado (2) → Descargar PDF (3)*.

### B. Estados de Retroalimentación de Formularios (Feedback Loop)
* **Prevenir Envío Doble**: Todo botón que envíe datos al servidor (ej: `Guardar Reunión`, `Registrar Empresa`) debe:
  1. Pasar a estado inhabilitado (`disabled`).
  2. Cambiar la opacidad al 60%.
  3. Reemplazar el texto o icono interno por un spinner de carga dinámico.
* **Confirmación Destructiva**: Acciones de eliminación física de registros (ej: anular un acta de reunión, eliminar un checklist o dar de baja a un usuario) deben activar un **Modal de Confirmación de Dos Pasos** donde se explique el impacto legal de la acción y se obligue al usuario a confirmar escribiendo la palabra `"ELIMINAR"`.

### C. Estados Vacíos (Empty States System)
Nunca mostrar listas vacías o rejillas en blanco. Si no existen registros guardados, utilizar el componente estandarizado `EmptyStateCard` que debe constar de:
1. Un icono translúcido del color del módulo (ej: azul para bitácora, morado para academia).
2. Un título claro que describa la ausencia del elemento (*"Aún no registras reuniones de comités"*).
3. Un párrafo explicativo secundario con llamada a la acción (*"Graba tu primera reunión utilizando la herramienta de dictado por voz para documentar compromisos"*).
4. Un botón de acción rápida destacado en color primario (*"Grabar Reunión"*).

---

## 📝 3. Historias de Usuario (User Stories)

### US-01: Visualización y Cambio de Cliente (Multi-tenancy)
> **COMO** Consultor Corporativo de Ávila Elgueta (`super_admin`)  
> **QUIERO** poder cambiar de empresa en tiempo real a través de un selector ubicado en la barra de navegación del Dashboard  
> **PARA** auditar el estado de cumplimiento de distintos clientes de manera rápida y sin necesidad de cerrar y abrir sesión.

* **Criterios de Aceptación (Gherkin)**:
  * **Escenario 1: Cambio exitoso de empresa activa**
    * **Dado** que he iniciado sesión como `super_admin` y estoy visualizando el Dashboard de "Minera Los Andes SpA",
    * **Cuando** hago clic en el selector de empresa de la barra superior y selecciono "Constructora Sur Ltda",
    * **Entonces** el sistema actualiza el TenantID en las cookies y localStorage, refresca los datos e introduce una animación de carga tipo esqueleto, y
    * **Y** despliega en pantalla únicamente las alertas, reuniones y capacitaciones asociadas a "Constructora Sur Ltda".
  * **Escenario 2: Bloqueo de acceso cruzado para cliente común**
    * **Dado** que he iniciado sesión con una cuenta asociada al rol de `admin_client` de "Constructora Sur Ltda",
    * **Cuando** intento ingresar manualmente a la ruta `/dashboard` escribiendo el ID de "Minera Los Andes SpA" en la URL,
    * **Entonces** el middleware intercepta la petición y me redirige a mi dashboard autorizado de "Constructora Sur Ltda", mostrando un mensaje de error de acceso denegado.

---

### US-02: Autoevaluación de Diagnóstico (Módulo Onboarding)
> **COMO** Administrador del Cliente (`admin_client`)  
> **QUIERO** responder las preguntas del checklist de diagnóstico inicial de compliance y adjuntar las evidencias en formato PDF  
> **PARA** calcular la tasa de cumplimiento inicial de mi organización frente a normativas como la Ley Karin o Ley 20.393.

* **Criterios de Aceptación (Gherkin)**:
  * **Escenario 1: Actualización automática del score**
    * **Dado** que estoy en la sección de `/dashboard/onboarding` respondiendo las preguntas del checklist,
    * **Cuando** marco el estado de la brecha "Contar con canal de denuncias anónimo" como "Cumple" y presiono guardar,
    * **Entonces** el sistema recalcula inmediatamente el porcentaje global de cumplimiento del Tenant y actualiza el gráfico del panel principal.
  * **Escenario 2: Obligatoriedad de archivo para ítems de alta criticidad**
    * **Dado** que estoy respondiendo una pregunta etiquetada con prioridad "Crítica" (ej: "Procedimiento de investigación interna redactado"),
    * **Cuando** intento cambiar el estado a "Cumple" sin haber subido un archivo de evidencia de respaldo,
    * **Entonces** el sistema deshabilita el botón de guardar y muestra un mensaje de advertencia: *"Las normativas críticas requieren la subida de un documento de respaldo en PDF para validar el cumplimiento"*.

---

### US-03: Grabación y Transcripción de Comités (Módulo Bitácora)
> **COMO** Administrador del Cliente (`admin_client`)  
> **QUIERO** dictar los temas de la reunión de comités utilizando el sistema de grabación por voz de la plataforma  
> **PARA** autogenerar las minutas y actas de cumplimiento sin necesidad de transcribir manualmente.

* **Criterios de Aceptación (Gherkin)**:
  * **Escenario 1: Inicialización del servicio de reconocimiento de voz**
    * **Dado** que me encuentro en el formulario de creación de acta en `/dashboard/bitacora/new`,
    * **Cuando** hago clic en el botón "Iniciar Micrófono",
    * **Entonces** el navegador solicita permisos para usar el hardware de audio,
    * **Y** al hablar, se visualiza un ecualizador en onda (Framer Motion) que simula la voz activa, mientras que el texto transcrito se escribe dinámicamente en el campo "Temas Tratados".
  * **Escenario 2: Corte seguro de recursos físicos**
    * **Dado** que estoy en medio de una grabación de voz activa,
    * **Cuando** hago clic en el botón "Guardar Reunión" o decido salir del módulo haciendo clic en el menú lateral,
    * **Entonces** el sistema finaliza instantáneamente la instancia de Web Speech API,
    * **Y** apaga la luz de grabación de micrófono del navegador, previniendo fugas de memoria o riesgos de escucha indeseada.

---

### US-04: Capacitación Interactiva y Evaluaciones (Módulo Academia)
> **COMO** Colaborador de la empresa (`user`)  
> **QUIERO** ver el video asignado a la normativa vigente y responder un cuestionario de opción múltiple  
> **PARA** certificar mis conocimientos en políticas de prevención de delitos e infracciones laborales.

* **Criterios de Aceptación (Gherkin)**:
  * **Escenario 1: Control de reproducción obligatoria**
    * **Dado** que he ingresado a la lección "Prevención del Acoso Laboral - Ley Karin",
    * **Cuando** el video de Vimeo/YouTube no ha finalizado su reproducción completa,
    * **Entonces** el botón "Iniciar Evaluación de la Lección" se muestra inhabilitado y desvanecido en pantalla.
  * **Escenario 2: Porcentaje de aprobación y habilitación de diploma**
    * **Dado** que he completado la visualización del video y se ha habilitado el cuestionario de 5 preguntas,
    * **Cuando** respondo las preguntas obteniendo 4 correctas de 5 (80% de aprobación requerido),
    * **Entonces** el sistema registra el estado del curso como "Aprobado" en Firestore,
    * **Y** activa el botón de descarga del diploma de participación.

---

### US-05: Emisión de Certificado de Cumplimiento (Módulo Academia)
> **COMO** Colaborador de la empresa (`user`)  
> **QUIERO** exportar mi diploma de capacitación aprobado en formato PDF  
> **PARA** presentarlo como respaldo físico o digital ante las auditorías del departamento de Recursos Humanos.

* **Criterios de Aceptación (Gherkin)**:
  * **Escenario 1: Generación y descarga asíncrona de PDF**
    * **Dado** que he finalizado con éxito la evaluación con un score superior al 80%,
    * **Cuando** hago clic en el botón "Descargar Certificado",
    * **Entonces** el sistema descarga en segundo plano la librería `jsPDF`,
    * **Y** genera un PDF estructurado con el logo de Ávila Elgueta, el RUT de mi empresa empleadora, mi nombre completo, la fecha de aprobación y un código criptográfico único de validación (firma digital).

---

### US-06: Generador de Informes Mensuales (Módulo Reportes)
> **COMO** Consultor Directivo / Super Admin (`super_admin`)  
> **QUIERO** generar un informe ejecutivo mensual consolidando todo el historial de capacitaciones, actas y brechas mitigadas en PDF  
> **PARA** presentarlo ante el directorio de la empresa cliente como prueba documental del programa de compliance.

* **Criterios de Aceptación (Gherkin)**:
  * **Escenario 1: Generación exitosa de informe consolidado**
    * **Dado** que me encuentro en la sección de `/dashboard/reportes`,
    * **Cuando** selecciono el mes de "Mayo 2026" y hago clic en "Generar Reporte PDF",
    * **Entonces** el sistema recopila los registros de asistencia a capacitaciones del mes, el listado de actas firmadas de comités y la actualización del porcentaje de brechas,
    * **Y** descarga un documento PDF multipágina con portadas ejecutivas, tablas y gráficos de barras consolidados.
  * **Escenario 2: Bloqueo por falta de datos mínimos**
    * **Dado** que selecciono un periodo donde no se han registrado reuniones ni actividades de capacitación,
    * **Cuando** intento presionar "Generar Reporte PDF",
    * **Entonces** el sistema inhabilita el botón y despliega una notificación de error indicando: *"No existen datos suficientes para generar un reporte del periodo seleccionado. Es necesario registrar al menos una reunión o actividad en la bitácora"*.

---

## 🛠️ 4. Plan de Acción y Solución de Cuellos de Botella Técnicos

A partir de la auditoría de UI, se establecen las siguientes acciones correctivas para la etapa de desarrollo:

### 1. Eliminación del Layout Shift (Flicker en F5)
* **Causa**: El cliente renderiza la estructura principal (`Layout`) antes de que Next.js o el estado global de React resuelvan el tenant de `localStorage`.
* **Solución**:
  * Implementar un componente `SkeletonDashboard` que replique las dimensiones exactas de las tarjetas y el gráfico lateral utilizando un fondo gris degradado animado (`animate-pulse`).
  * En `dashboard/page.tsx`, reemplazar el retorno nulo (`if (!selectedTenant || !data) return null;`) por el renderizado de dicho `SkeletonDashboard` durante la fase de hidratación.

### 2. Estandarización de Contraste y Accesibilidad (WCAG AA)
* **Causa**: Clases Tailwind de baja legibilidad en textos pequeños (`text-slate-400` sobre fondos claros).
* **Solución**:
  * Reemplazar la paleta de colores para textos informativos de `text-slate-400` a `text-slate-600` (legibilidad contrastante superior a 4.5:1).
  * Agregar la propiedad `aria-hidden="true"` a todos los iconos decorativos para mejorar la lectura de lectores de pantalla.

### 3. Escalabilidad Móvil en Gráficos (Recharts Responsiveness)
* **Causa**: Las leyendas fijas de Recharts deforman o desbordan la pantalla en vistas móviles inferiores a 400px.
* **Solución**:
  * Utilizar la directiva `ResponsiveContainer` con alto dinámico.
  * Condicionar el despliegue de las leyendas usando variables de breakpoints: ocultar la leyenda tradicional del gráfico circular en móvil (`hidden md:block`) y en su lugar, listar los porcentajes en una lista vertical estructurada en la parte inferior del gráfico.
