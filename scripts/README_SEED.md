# 🎓 Script para Agregar Capacitaciones a Firestore

## Opción 1: Usar la Consola de Firebase (Recomendado)

### Pasos

1. Ve a la consola de Firebase: <https://console.firebase.google.com>
2. Selecciona tu proyecto "Compliance"
3. Ve a Firestore Database
4. Crea una nueva colección llamada `trainings`
5. Agrega los documentos manualmente o usa el script de importación

---

## Opción 2: Script de Node.js

### Requisitos previos

```bash
npm install firebase-admin
```

### Configuración

1. Descarga tu Service Account Key desde Firebase Console
2. Guárdalo como `serviceAccountKey.json` en la raíz del proyecto
3. Actualiza el `tenantId` y `createdBy` en el script

### Ejecutar

```bash
node scripts/seed-trainings.js
```

---

## Opción 3: Agregar manualmente desde la aplicación

Voy a crear una página de administración donde puedes agregar las capacitaciones con un solo clic.

### Ruta: `/dashboard/admin/seed-data`

Esta página tendrá un botón que agregará automáticamente las 12 capacitaciones usando tu sesión actual de Firebase.

---

## 📋 Datos de las Capacitaciones

Las 12 capacitaciones están definidas en el script y cubren:

### 🔴 Cumplimiento Penal (3)

1. Introducción a la Ley 20.393
2. Modelo de Prevención de Delitos
3. Canal de Denuncias

### 💼 Cumplimiento Laboral (3)

4. Derechos Fundamentales en el Trabajo
2. Prevención de Acoso Laboral y Sexual
3. Gestión de Jornada Laboral

### 🌱 Cumplimiento Ambiental (3)

7. Introducción a la Normativa Ambiental
2. Gestión de Residuos y Economía Circular
3. Cambio Climático y Huella de Carbono

### ⚠️ Seguridad y Salud Ocupacional (3)

10. Ley 16.744: Sistema de Seguridad Social
2. Identificación de Peligros (IPER)
3. Protocolo de Riesgos Psicosociales

---

## 🎯 Estados de las Capacitaciones

- **Programadas (scheduled):** 9 capacitaciones
- **En Curso (in_progress):** 1 capacitación
- **Completadas (completed):** 2 capacitaciones

Esto te permitirá ver diferentes estados en el dashboard.
