# Protocolo de Pruebas de Funcionalidad y Validación Final (Staging & Pre- Lanzamiento)

Este documento establece la guía de validación funcional en el entorno de **Staging** (Pre-producción) y los criterios de aceptación (**Go/No-Go**) antes de realizar el despliegue final a producción del sistema **Compliance Pro**.

---

## 🚀 1. Configuración del Entorno de Staging

Para realizar pruebas equivalentes a producción, se recomiendan dos modalidades:

### A. Staging Local (Simulación de Producción en Local)
Permite correr la aplicación localmente compilada y optimizada en Node.js, emulando al 100% el comportamiento de producción (incluyendo la carga dinámica de bundles).
1. Compilar el proyecto en limpio:
   ```bash
   npm run build
   ```
2. Iniciar el servidor local en modo producción:
   ```bash
   npm run start
   ```
3. Acceder mediante el navegador a `http://localhost:3000`.

### B. Staging Cloud (Vercel Preview Deployment)
Permite verificar la aplicación en la infraestructura real en la nube sin alterar la producción.
1. Crear una rama dedicada a staging (ej. `staging` o `preview`) o subir la rama actual de auditoría:
   ```bash
   git checkout -b staging
   git push origin staging
   ```
2. Vercel generará automáticamente una **Preview URL** asociada a la compilación de la rama `staging`.
3. Validar las variables de entorno de Staging en la consola de Vercel (verificando que `NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS` esté correctamente seteado con los correos de prueba correspondientes).

---

## 📋 2. Matriz de Pruebas de Funcionalidad Manuales (Checklist de Aceptación)

### 🔑 Bloque 1: Autenticación, Sesión y Persistencia (F5)

| Paso | Acción de Prueba | Comportamiento Esperado | Estado |
| :---: | :--- | :--- | :---: |
| **1.1** | Iniciar sesión en Modo Demo desde `/login`. | Redirección exitosa a `/dashboard`. Se debe establecer la cookie `demo_session=true` en el navegador. | `[ ]` Pendiente |
| **1.2** | Presionar **F5** (recarga física) en `/dashboard/academia`. | La sesión debe persistir sin parpadeos bruscos ni redirecciones automáticas a `/login`. | `[ ]` Pendiente |
| **1.3** | Cerrar sesión desde el menú de usuario. | Redirección inmediata a `/login`. La cookie `demo_session` debe eliminarse del navegador síncronamente. | `[ ]` Pendiente |
| **1.4** | Iniciar sesión mediante Google Auth (si la configuración de Firebase está activa). | Acceso autorizado si el correo coincide con el perfil registrado. Inyección de cookie de Firebase `__session`. | `[ ]` Pendiente |
| **1.5** | Intentar iniciar sesión con un correo no autorizado. | El sistema debe rechazar el acceso en base a la lista blanca, realizar `signOut` de inmediato y mostrar mensaje de error en la UI. | `[ ]` Pendiente |

---

### 🎙️ Bloque 2: Grabación de Audio y Transcripción (Hardware)

| Paso | Acción de Prueba | Comportamiento Esperado | Estado |
| :---: | :--- | :--- | :---: |
| **2.1** | Entrar a la sección de transcripción y hacer clic en **Grabar**. | El navegador debe solicitar permiso de micrófono. Al denegarlo, se debe mostrar un aviso de error sin romper la interfaz. | `[ ]` Pendiente |
| **2.2** | Conceder permisos y comenzar la grabación. | El indicador LED/icono del micrófono en el navegador (ej: círculo rojo en la pestaña) debe encenderse. Se debe ver el temporizador correr. | `[ ]` Pendiente |
| **2.3** | Hablar durante 10 segundos y detener la grabación. | Se genera el archivo de audio. El LED/icono del micrófono en el navegador debe **apagarse de inmediato**, asegurando la liberación física del hardware. | `[ ]` Pendiente |
| **2.4** | Salir abruptamente de la página de grabación (cambiar de ruta) durante la grabación activa. | Todas las pistas de audio (`MediaStreamTrack`) deben detenerse y liberarse de inmediato, apagando el hardware de grabación. | `[ ]` Pendiente |

---

### 🎓 Bloque 3: Módulo de Academia y Carga de Cursos

| Paso | Acción de Prueba | Comportamiento Esperado | Estado |
| :---: | :--- | :--- | :---: |
| **3.1** | Crear un nuevo curso en `/dashboard/academia/new` completando fechas y datos. | El curso se almacena correctamente en memoria (modo demo) o en Firestore. | `[ ]` Pendiente |
| **3.2** | Añadir dos módulos con duraciones de `15` y `35` minutos. | La duración total del curso en la tarjeta resumen debe actualizarse dinámicamente a **50 minutos** (`totalDuration`). | `[ ]` Pendiente |
| **3.3** | Eliminar uno de los módulos creados. | La duración del curso debe recalcularse de forma automática restando la duración del módulo eliminado. | `[ ]` Pendiente |
| **3.4** | Recargar la página físicamente (**F5**) tras registrar cambios de cursos. | La aplicación debe renderizar correctamente los cursos sin crashes ni pantallas en blanco, comprobando que las fechas (`Date`) se deserialicen de forma nativa. | `[ ]` Pendiente |

---

### 📊 Bloque 4: Generación de Reportes y Carga Dinámica (Rendimiento)

| Paso | Acción de Prueba | Comportamiento Esperado | Estado |
| :---: | :--- | :--- | :---: |
| **4.1** | Navegar a `/dashboard/reportes`. | La página debe cargar de forma instantánea al no descargar la librería pesada de PDFs en el bundle inicial. | `[ ]` Pendiente |
| **4.2** | Hacer clic en **Descargar PDF** o **Generar Reporte**. | Se debe activar la importación dinámica en segundo plano de `jsPDF` y `jspdf-autotable`. | `[ ]` Pendiente |
| **4.3** | Validar la descarga del documento PDF. | El PDF debe descargarse correctamente con la estructura de tablas y métricas sin errores en la consola del desarrollador. | `[ ]` Pendiente |

---

### 🛡️ Bloque 5: Seguridad Multitenant y RBAC

| Paso | Acción de Prueba | Comportamiento Esperado | Estado |
| :---: | :--- | :--- | :---: |
| **5.1** | Iniciar sesión con un usuario con rol de **Trabajador/Usuario** (`user`). | Solo debe cargarse la información de su tenant asociado. El tenant se selecciona de forma automática al ser el único disponible. | `[ ]` Pendiente |
| **5.2** | Intentar acceder a `/dashboard/admin` o `/dashboard/admin/participants` con el rol `user`. | El middleware o el control de vistas del cliente debe bloquear el paso o mostrar el selector correspondiente de denegación. | `[ ]` Pendiente |
| **5.3** | Iniciar sesión como **Administrador de Cliente** (`admin_client`) e intentar editar la información de su tenant. | Operación de edición aprobada e implementada correctamente. | `[ ]` Pendiente |
| **5.4** | Iniciar sesión como **Administrador de Cliente** (`admin_client`) e intentar crear o eliminar una empresa. | Operación denegada en cliente antes del envío al servidor, arrojando un error visual de privilegios insuficientes. | `[ ]` Pendiente |

---

## 🚦 3. Criterios de Aceptación Pre-Lanzamiento (Go/No-Go)

Para autorizar la fusión (`merge`) a la rama principal (`main`) y su posterior despliegue en producción en la URL pública, se deben cumplir los siguientes requisitos estrictos:

1. **[x] Linter limpio:** Ningún error reportado por `npm run lint`.
2. **[x] Build exitoso:** Compilación de producción estática finalizada sin advertencias críticas de Firebase o imports.
3. **[x] Suite de Pruebas Unitarias al 100%:** Las 36 pruebas unitarias implementadas deben pasar con éxito (`npm run test`).
4. **[ ] Aprobación Funcional Manual:** Todos los pasos de la sección de matriz de pruebas manuales en Staging deben marcarse como exitosos (`[x]`).
5. **[x] Control de Seguridad de Llaves:** Validar que las variables de entorno de producción están protegidas en el panel de Vercel y no existan correos hardcodeados de Super Admins en el código fuente.

---

## 📣 4. Plan de Despliegue en Producción (Vercel)

Una vez obtenidas las firmas del checklist manual de Staging:
1. Asegurarse de estar en la rama de despliegue correspondiente.
2. Hacer commit y empujar los cambios a la rama principal (`main`):
   ```bash
   git checkout main
   git merge staging
   git push origin main
   ```
3. Vercel activará el deployment automático de producción.
4. Monitorear los logs de compilación de Vercel y verificar el sitio público: [https://compliance-pro-indol.vercel.app](https://compliance-pro-indol.vercel.app).
