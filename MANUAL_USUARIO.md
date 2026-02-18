# 📘 Manual de Usuario — Compliance Pro

**Plataforma de Gestión de Cumplimiento Normativo**  
Ávila Elgueta Consultores  
Versión 1.0 — Febrero 2026

---

## 📑 Tabla de Contenidos

1. [Introducción](#1-introducción)
2. [Acceso a la Plataforma](#2-acceso-a-la-plataforma)
3. [Selección de Empresa](#3-selección-de-empresa)
4. [Dashboard Principal](#4-dashboard-principal)
5. [Módulo de Bitácora (Reuniones)](#5-módulo-de-bitácora-reuniones)
6. [Módulo de Academia](#6-módulo-de-academia)
7. [Módulo de Reportes y PDF](#7-módulo-de-reportes-y-pdf)
8. [Módulo de Configuración](#8-módulo-de-configuración)
9. [Flujo Completo de Uso](#9-flujo-completo-de-uso)
10. [Preguntas Frecuentes](#10-preguntas-frecuentes)

---

## 1. Introducción

**Compliance Pro** es una plataforma SaaS diseñada para la gestión integral del cumplimiento normativo en empresas chilenas. Cubre las áreas de:

| Área | Descripción | Icono |
|------|-------------|-------|
| **Penal** | Modelo de Prevención de Delitos (Ley 20.393) | ⚖️ |
| **Laboral** | Ley Karin, código del trabajo, acoso laboral | 👷 |
| **Ambiental** | ISO 14001, gestión ambiental, SERNAGEOMIN | 🌿 |
| **Seguridad** | ISO 45001, prevención de riesgos, EPP | 🛡️ |

### Características Principales

- ✅ Dashboard con KPIs en tiempo real
- ✅ Bitácora de reuniones de comité
- ✅ Academia con cursos en video (YouTube)
- ✅ Generación de reportes PDF profesionales
- ✅ Gestión multi-tenant (múltiples empresas)
- ✅ Alertas y seguimiento de riesgos

---

## 2. Acceso a la Plataforma

### 2.1 URL de Acceso

- **Producción**: <https://compliance-pro.vercel.app>
- **Desarrollo local**: <http://localhost:3000>

### 2.2 Inicio de Sesión

1. Ingresa a la URL de la plataforma
2. Se muestra la **Landing Page** con información del producto
3. Haz clic en **"Iniciar Sesión"** o **"Comenzar Ahora"**
4. Ingresa tu correo y contraseña
5. También puedes usar **Google Sign-In** para un acceso rápido

### 2.3 Registro de Cuenta Nueva

1. En la página de login, haz clic en **"Registrarse"**
2. Completa el formulario con:
   - Nombre completo
   - Correo electrónico
   - Contraseña (mínimo 6 caracteres)
3. Confirma tu cuenta desde el correo de verificación

> 💡 **Modo Demo**: La plataforma incluye datos demo precargados para que puedas explorar todas las funcionalidades sin configurar nada.

---

## 3. Selección de Empresa

### 3.1 Pantalla de Empresas

Al iniciar sesión, se muestra el **selector de empresas** con las organizaciones a las que tienes acceso.

```
┌──────────────────────────────────────────┐
│  🏢 Selecciona tu Empresa               │
│                                          │
│  ┌─────────────────┐ ┌─────────────────┐ │
│  │ Minera Los Andes│ │ Constructora    │ │
│  │ SpA             │ │ del Pacífico    │ │
│  │ Score: 72%      │ │ Score: 68%      │ │
│  │ [Seleccionar]   │ │ [Seleccionar]   │ │
│  └─────────────────┘ └─────────────────┘ │
│                                          │
│  [+ Agregar Nueva Empresa]              │
└──────────────────────────────────────────┘
```

### 3.2 Información de cada Tarjeta

- **Nombre de la empresa**
- **RUT** de la organización
- **Score de cumplimiento** (porcentaje de 0-100%)
- **Indicador visual** de color según nivel de cumplimiento

### 3.3 Agregar Nueva Empresa

1. Clic en **"+ Agregar Nueva Empresa"**
2. Completa los datos:
   - Nombre de la empresa
   - RUT
   - Industria (Minería, Construcción, etc.)
   - Número de empleados
   - Datos de contacto
3. Haz clic en **"Crear Empresa"**

---

## 4. Dashboard Principal

### 4.1 Vista General

El dashboard es la pantalla principal después de seleccionar una empresa. Muestra un resumen ejecutivo del estado de cumplimiento.

```
┌─────────────────────────────────────────────────────────┐
│ ☰  Dashboard                    🏢 Minera Los Andes  🔔│
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                  │
│  │ 72%  │ │  6   │ │  3   │ │  2   │                  │
│  │Score │ │Reun. │ │Venc. │ │Alert.│                  │
│  └──────┘ └──────┘ └──────┘ └──────┘                  │
│                                                         │
│  📊 Evolución del Cumplimiento     📋 Actividad        │
│  ┌─────────────────────┐          ┌──────────────┐     │
│  │  ▓▓▓                │          │ • Reunión... │     │
│  │  ▓▓▓▓               │          │ • Tarea...   │     │
│  │  ▓▓▓▓▓              │          │ • Capac...   │     │
│  │  Sep Oct Nov Dic Ene │          │ • Alerta...  │     │
│  └─────────────────────┘          └──────────────┘     │
│                                                         │
│  📈 Score por Categoría                                 │
│  ⚖️ Penal: 72%  👷 Laboral: 75%                       │
│  🌿 Ambiental: 65%  🛡️ Seguridad: 72%                │
│                                                         │
│  ⚠️ Alertas y Riesgos Activos                          │
│  🔴 Canal de Denuncias - Sin implementar (45 días)     │
│  🟠 Incidente Ambiental - Informe pendiente (12 días)  │
│  🟠 Capacitación Ley Karin - 56 sin completar          │
└─────────────────────────────────────────────────────────┘
```

### 4.2 KPIs Principales

| KPI | Descripción |
|-----|-------------|
| **Score General** | Porcentaje de cumplimiento promedio (0-100%) |
| **Reuniones** | Total de reuniones realizadas vs programadas |
| **Tareas Vencidas** | Compromisos con fecha vencida sin completar |
| **Alertas Críticas** | Riesgos de nivel crítico que requieren acción inmediata |

### 4.3 Gráficos

- **Evolución del Cumplimiento**: Gráfico lineal de los últimos 6 meses por categoría
- **Score por Categoría**: Barras con el porcentaje de cada área (Penal, Laboral, Ambiental, Seguridad)
- **Distribución de Tareas**: Gráfico de torta por categoría

### 4.4 Actividad Reciente

Muestra cronológicamente las últimas acciones realizadas:

- Reuniones registradas
- Tareas completadas/vencidas
- Capacitaciones finalizadas
- Reportes generados
- Alertas activas

---

## 5. Módulo de Bitácora (Reuniones)

### 5.1 Acceso

Desde el menú lateral: **☰ → Bitácora**

### 5.2 Lista de Reuniones

Muestra todas las reuniones del comité de cumplimiento:

| Campo | Descripción |
|-------|-------------|
| **Título** | Nombre de la reunión |
| **Fecha** | Fecha y hora de realización |
| **Ubicación** | Sala o lugar |
| **Asistentes** | Cantidad de participantes |
| **Temas** | Número de temas tratados |
| **Acuerdos** | Compromisos generados |
| **Estado** | Completada / Programada / Cancelada |
| **Audio** | Indicador si tiene grabación de audio |
| **Transcripción** | Indicador si tiene transcripción |

### 5.3 Estados de las Reuniones

- 🟢 **Completada**: Reunión realizada con acta registrada
- 🔵 **Programada**: Reunión futura agendada
- 🔴 **Cancelada**: Reunión que no se realizó

### 5.4 Detalle de Reunión

Al hacer clic en una reunión, puedes ver:

- Información completa
- Lista de asistentes
- Temas tratados
- Acuerdos y compromisos generados
- Audio de la sesión (si está disponible)
- Transcripción (si está disponible)

---

## 6. Módulo de Academia

### 6.1 Acceso

Desde el menú lateral: **☰ → Academia**

### 6.2 Vista Principal

Muestra un catálogo de cursos y capacitaciones disponibles.

```
┌─────────────────────────────────────────────────┐
│  🎓 Academia de Cumplimiento                    │
│  ┌────────┐ ┌────────┐ ┌────────┐              │
│  │Stats KPI│ │Stats KPI│ │Stats KPI│             │
│  └────────┘ └────────┘ └────────┘              │
│                                                  │
│  🔍 [Buscar cursos...]   [Todos ▾] [Activos ▾] │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │ 🛡️ Prevención de Riesgos en Minería     │   │
│  │ Obligatorio • 45 participantes           │   │
│  │ ████████████░░░░ 84%                     │   │
│  │ Instructor: Roberto Silva • ⭐ 4.8       │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │ ⚖️ Ley Karin - Acoso Laboral            │   │
│  │ Obligatorio • 145 participantes          │   │
│  │ ██████████░░░░░░ 61%                     │   │
│  │ Instructor: Patricia Lagos • ⭐ 4.5      │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  📺 Banner: Canal de YouTube                    │
└─────────────────────────────────────────────────┘
```

### 6.3 Información de cada Curso

| Campo | Descripción |
|-------|-------------|
| **Título** | Nombre del curso |
| **Categoría** | Penal / Laboral / Ambiental / Seguridad |
| **Tipo** | Obligatorio / Opcional |
| **Participantes** | Total de personas asignadas |
| **Progreso** | Barra visual con porcentaje de avance |
| **Estado** | Activo / Completado / Programado |
| **Instructor** | Nombre del facilitador |
| **Calificación** | Valoración promedio (1-5 estrellas) |

### 6.4 Detalle del Curso

Al hacer clic en un curso, se abre la **vista de detalle**:

```
┌──────────────────────────────────────────────────────┐
│  ← Volver   Prevención de Riesgos en Minería         │
├──────────────────────────────────────────────────────┤
│                                                       │
│  ┌───────────────────────┐  ┌────────────────────┐   │
│  │                       │  │ MÓDULOS            │   │
│  │   📺 VIDEO YOUTUBE    │  │                    │   │
│  │   (Reproductor)       │  │ ✅ 1. Introducción │   │
│  │                       │  │ ✅ 2. Marco Legal  │   │
│  └───────────────────────┘  │ ▶️ 3. Evaluación   │   │
│                              │ ⬚ 4. Protocolos   │   │
│  Progreso: ████████░░ 75%   │ ⬚ 5. Casos         │   │
│                              └────────────────────┘   │
│  📊 Estadísticas del Curso                            │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐               │
│  │  5   │ │  75% │ │  45  │ │ 4.8  │               │
│  │Módulos│ │Avance│ │Partic│ │Rating│               │
│  └──────┘ └──────┘ └──────┘ └──────┘               │
│                                                       │
│  [← Módulo Anterior]  [Marcar Completado]  [Sig. →] │
│                                                       │
│  🎓 Instructor: Roberto Silva                        │
│  📧 r.silva@minera.cl                                │
│                                                       │
│  🏆 ¡Obtén tu certificado al completar el 100%!     │
└──────────────────────────────────────────────────────┘
```

### 6.5 Funcionalidades del Detalle

#### Reproductor de Video

- Videos alojados en YouTube (no listados)
- Se embeben directamente en la plataforma
- Cada módulo tiene su propio video

#### Tracking de Progreso

- Marca cada módulo como completado con el botón **"Marcar como Completado"**
- El progreso se actualiza en tiempo real (círculo animado)
- Navega entre módulos con los botones **Anterior** / **Siguiente**

#### Certificado

- Al completar el **100%** de los módulos aparece el botón **"Descargar Certificado"**
- El certificado incluye nombre del curso, fecha y participante

---

## 7. Módulo de Reportes y PDF

### 7.1 Acceso

Desde el menú lateral: **☰ → Reportes**

### 7.2 Pestañas

- **Generar Reporte**: Crear un nuevo reporte PDF
- **Historial (5)**: Ver reportes generados anteriormente

### 7.3 Generar un Reporte PDF

#### Paso 1: Seleccionar Tipo de Reporte

| Tipo | Descripción |
|------|-------------|
| **Mensual** | Resumen del mes seleccionado |
| **Trimestral** | Análisis de 3 meses |
| **Anual** | Informe completo del año |

#### Paso 2: Seleccionar Período

- Usa el selector de fecha para elegir el mes/período

#### Paso 3: Elegir Secciones a Incluir

Marca/desmarca las secciones que quieres en el reporte:

| Sección | Contenido |
|---------|-----------|
| ✅ **Score de Cumplimiento** | Scores por categoría, evolución histórica, tendencia |
| ✅ **Reuniones y Bitácora** | Listado de reuniones, asistentes, temas, acuerdos |
| ✅ **Compromisos y Tareas** | Estado de tareas, responsables, vencimientos, prioridades |
| ✅ **Capacitaciones** | Cursos activos, avance de participantes, completados |
| ✅ **Alertas y Riesgos** | Riesgos críticos, días abiertos, recomendaciones |

#### Paso 4: Generar

- Haz clic en **"Generar Reporte PDF"**
- Espera 1-2 segundos mientras se genera
- El PDF se descarga automáticamente a tu computador

### 7.4 Estructura del PDF Generado

El PDF profesional incluye **8 páginas**:

| Página | Contenido |
|--------|-----------|
| **1** | **Portada** — Logo, título, empresa, RUT, score general, fecha |
| **2** | **Resumen Ejecutivo** — KPIs, tabla de indicadores |
| **3** | **Score por Categoría** — Cards por área, tabla histórica, tendencia |
| **4** | **Reuniones** — Estadísticas, tabla con detalle de cada reunión |
| **5** | **Compromisos** — Estado de tareas con colores por prioridad |
| **6** | **Capacitaciones** — Progreso de cada curso, avance porcentual |
| **7** | **Alertas y Riesgos** — Severidad, recomendaciones prioritarias |
| **8** | **Firmas** — 3 espacios de firma, disclaimer legal |

### 7.5 Vista Previa

Debajo del botón de generación, se muestra una **vista previa** del reporte con:

- Header con logo de Compliance Pro
- Título del informe
- Gráficos de cumplimiento
- Resumen de datos

### 7.6 Historial de Reportes

En la pestaña **"Historial"**, puedes ver reportes generados anteriormente:

- Nombre del reporte
- Tipo (Mensual/Trimestral/Anual)
- Fecha de generación
- Tamaño del archivo
- Botones para **Ver** o **Descargar** nuevamente

---

## 8. Módulo de Configuración

### 8.1 Acceso

Desde el menú lateral: **☰ → Configuración**

### 8.2 Pestañas de Configuración

#### 🏢 Empresa

- Nombre de la empresa
- RUT
- Industria
- Dirección
- Datos de contacto (email, teléfono)

#### 👥 Usuarios

- Lista de usuarios del sistema
- Roles: Admin, Oficial de Cumplimiento, Supervisor, Viewer
- Agregar/eliminar usuarios
- Cambiar roles

#### 🔔 Notificaciones

- Configurar alertas por email
- Frecuencia de notificaciones
- Tipos de eventos a notificar:
  - Tareas próximas a vencer
  - Reuniones programadas
  - Capacitaciones pendientes
  - Alertas de riesgo

#### 🔗 Integraciones

- Conexión con servicios externos
- Google Calendar
- Slack
- Microsoft Teams
- Email SMTP

#### 🔒 Seguridad

- Cambio de contraseña
- Autenticación de dos factores (2FA)
- Sesiones activas
- Logs de acceso

---

## 9. Flujo Completo de Uso

### 🔄 Flujo Diario Recomendado

```
                    ┌──────────────┐
                    │  INICIO      │
                    │  Login       │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  Seleccionar │
                    │  Empresa     │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  DASHBOARD   │◄────────────────────┐
                    │  Revisar KPIs│                     │
                    └──────┬───────┘                     │
                           │                             │
              ┌────────────┼────────────┐                │
              │            │            │                │
       ┌──────▼──────┐ ┌──▼────┐ ┌─────▼─────┐         │
       │  BITÁCORA   │ │ACADEMIA│ │ REPORTES  │         │
       │  Reuniones  │ │ Cursos │ │    PDF    │         │
       └──────┬──────┘ └──┬────┘ └─────┬─────┘         │
              │            │            │                │
       ┌──────▼──────┐ ┌──▼────────┐ ┌─▼───────────┐   │
       │  Registrar  │ │ Tomar     │ │ Generar     │   │
       │  reunión    │ │ curso     │ │ reporte     │   │
       │  + acuerdos │ │ + video   │ │ + descargar │   │
       └──────┬──────┘ └──┬────────┘ └─┬───────────┘   │
              │            │            │                │
              └────────────┴────────────┘                │
                           │                             │
                    ┌──────▼───────┐                     │
                    │  Revisar     │                     │
                    │  alertas     │─────────────────────┘
                    │  y riesgos   │
                    └──────────────┘
```

### 📅 Flujo Semanal

| Día | Actividad | Módulo |
|-----|-----------|--------|
| **Lunes** | Revisar KPIs y alertas del dashboard | Dashboard |
| **Martes** | Verificar tareas vencidas y en progreso | Dashboard → Alertas |
| **Miércoles** | Registrar reuniones de comité | Bitácora |
| **Jueves** | Verificar avance de capacitaciones | Academia |
| **Viernes** | Generar reporte semanal (si aplica) | Reportes |

### 📆 Flujo Mensual

1. **Primera semana**: Revisar dashboard, identificar brechas
2. **Segunda semana**: Seguimiento de tareas pendientes y capacitaciones
3. **Tercera semana**: Reuniones de comité y registro en bitácora
4. **Cuarta semana**: Generar reporte mensual PDF y revisar riesgos

### 🎯 Flujo por Rol

#### Oficial de Cumplimiento

1. Dashboard → Revisar score general
2. Alertas → Atender riesgos críticos
3. Bitácora → Registrar reuniones de comité
4. Reportes → Generar informe mensual para directorio

#### Supervisor

1. Dashboard → Revisar tareas asignadas
2. Academia → Verificar capacitaciones de su equipo
3. Bitácora → Asistir a reuniones

#### Gerente General

1. Dashboard → Vista ejecutiva de KPIs
2. Reportes → Descargar informe PDF
3. Firma → Aprobar reporte mensual

---

## 10. Preguntas Frecuentes

### ¿Dónde se descargan los reportes PDF?

Los reportes se descargan a la carpeta de **Descargas** de tu navegador. El nombre del archivo sigue el formato:

```
Reporte_Cumplimiento_Mensual_NombreEmpresa_Febrero_2026.pdf
```

### ¿Puedo generar reportes con secciones específicas?

Sí. Antes de generar, puedes desmarcar las secciones que no necesitas incluir.

### ¿Los videos de los cursos se pueden ver sin internet?

No, los videos están alojados en YouTube y requieren conexión a internet.

### ¿Cómo se calculan los scores de cumplimiento?

Cada categoría tiene un porcentaje basado en:

- Tareas completadas vs pendientes
- Capacitaciones finalizadas
- Reuniones realizadas
- Riesgos mitigados

### ¿Puedo agregar más de una empresa?

Sí. El sistema es multi-tenant. Puedes gestionar múltiples empresas desde una sola cuenta.

### ¿Los datos son confidenciales?

Sí. Cada empresa solo ve sus propios datos. La autenticación es via Firebase y los datos se almacenan en Firestore con reglas de seguridad por tenant.

---

## 🔧 Información Técnica

| Aspecto | Detalle |
|---------|---------|
| **Framework** | Next.js 14 (App Router) |
| **Autenticación** | Firebase Auth |
| **Base de Datos** | Cloud Firestore |
| **Hosting** | Vercel |
| **PDF** | jsPDF + jspdf-autotable |
| **Gráficos** | Recharts |
| **Íconos** | Lucide React |
| **Repositorio** | github.com/kvil2025/compliance |

---

## 📞 Soporte

**Ávila Elgueta Consultores**  
📧 <soporte@avilaconsultores.cl>  
📱 Soporte técnico disponible en horario laboral  

---

*Documento generado automáticamente por Compliance Pro v1.0*  
*Última actualización: Febrero 2026*
