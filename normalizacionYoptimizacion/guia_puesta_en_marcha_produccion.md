# Guía de Puesta en Marcha en Producción, Servidores y Dominios

Esta guía detalla la configuración paso a paso de los servidores, dominios, variables de entorno y consolas de bases de datos para garantizar que el cliente realice el lanzamiento a producción de **Compliance Pro** de manera autónoma, segura y libre de errores operativos.

---

## 🌐 1. Servidor y Hosting (Vercel)

La aplicación utiliza la infraestructura serverless de **Vercel** por su integración nativa con Next.js, lo que elimina la necesidad de administrar servidores físicos o virtuales (VPS).

### A. Ubicación del Servidor (Server Region)
Dado que el público objetivo y la operación principal del cliente se encuentran en Chile/Latinoamérica, se debe asegurar que las funciones serverless de Next.js (como el middleware y APIs de contacto) se ejecuten en la región geográfica más cercana para minimizar la latencia:
1. En el panel de Vercel, navegar a **Settings > Functions**.
2. Buscar **Function Region** y configurarla en **Washington, D.C., USA (East) - `iad1`** o **South America (São Paulo, Brazil) - `gru1`**.

---

## 🔑 2. Variables de Entorno (Environment Variables)

Para evitar fugas de información, las variables de entorno de producción deben cargarse directamente en la interfaz de Vercel y **nunca** incluirse en los commits del repositorio de GitHub.

### Paso a paso para ingresarlas en Vercel:
1. Ir a **Project Settings > Environment Variables** en Vercel.
2. Ingresar una a una las siguientes variables con sus respectivos valores de producción:

| Nombre de la Variable | Tipo / Entorno | Descripción / Ejemplo |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS` | Producción | Correos con rol de Super Administrador (ej: `cristian.avila@geologgia.cl,alejandraoelgueta556@gmail.com`). |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Producción | API Key de Firebase de producción (inicia con `AIzaSy`). |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Producción | Dominio de Firebase Auth (ej: `compliance-pro-e9b40.firebaseapp.com`). |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Producción | ID único del proyecto de Firebase (ej: `compliance-pro-e9b40`). |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Producción| URL del almacenamiento de archivos (ej: `compliance-pro-e9b40.appspot.com`). |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`| Producción | ID numérico del remitente de mensajes. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Producción | Identificador de la aplicación web de Firebase. |

> [!IMPORTANT]
> Al configurar las variables en Vercel, asegúrate de marcar únicamente las casillas de **Production** y **Preview** para evitar que se mezclen con credenciales locales de desarrollo.

---

## 🔗 3. Configuración de Dominios en Vercel y DNS

Para asociar un dominio personalizado (ej. `compliance-pro.cl` o el subdominio de la empresa) a la plataforma en Vercel:

### A. Agregar el dominio en Vercel
1. Ir a **Settings > Domains** en el panel de Vercel.
2. Hacer clic en **Add**.
3. Escribir el dominio (ej. `compliance-pro.cl`) y seleccionar la opción recomendada: *"Redirect www.compliance-pro.cl to compliance-pro.cl"* (o viceversa) para estandarizar la URL.

### B. Configuración DNS (En el registrador de dominios, ej. NIC Chile)
Vercel generará de inmediato las instrucciones DNS requeridas para validar la propiedad del dominio. El cliente debe ingresar al panel DNS de su dominio y crear/modificar los siguientes registros:

* **Para el dominio principal (`compliance-pro.cl`):**
  * **Tipo:** `A`
  * **Nombre / Host:** `@` o vacío
  * **Valor / Destino:** `76.76.21.21` (Dirección IP de Vercel Anycast IP)

* **Para el subdominio con www (`www.compliance-pro.cl`):**
  * **Tipo:** `CNAME`
  * **Nombre / Host:** `www`
  * **Valor / Destino:** `cname.vercel-dns.com.`

> [!TIP]
> Una vez guardados los cambios DNS en el registrador, la propagación puede tardar entre 15 minutos y 4 horas. Vercel generará de forma automática y gratuita el certificado de seguridad SSL (HTTPS) una vez que detecte los registros correctos.

---

## 🔥 4. Configuración de Seguridad en Firebase (Consola de Producción)

Para evitar fallas de autenticación o vulneración de la base de datos, el cliente debe ajustar dos configuraciones vitales en la consola de Firebase:

### A. Autorización de Dominios para Google Auth (OAuth)
Cuando un usuario intenta iniciar sesión con Google en producción, la autenticación fallará si la URL del dominio de producción no está explícitamente autorizada en Firebase:
1. Ir a la [Consola de Firebase](https://console.firebase.google.com/).
2. Seleccionar el proyecto de producción e ir a **Build > Authentication > Settings**.
3. En la sección **Authorized Domains** (Dominios Autorizados), hacer clic en **Add Domain**.
4. Agregar el dominio de producción (ej. `compliance-pro.cl`) y el dominio de preview asignado por Vercel.

### B. Creación de Índices Compuestos en Cloud Firestore
El módulo de selección y carga de empresas (`TenantContext.tsx`) consulta la colección `tenants` ordenando los registros por nombre (`orderBy('name')`). Si esta colección crece, Firestore requiere un índice compuesto activo para procesar la consulta sin fallar:
1. En la consola de Firebase, ir a **Build > Firestore Database > Indexes**.
2. Hacer clic en **Add Index** (o crear un índice simple/compuesto según se requiera).
3. Configurar el índice:
   * **Colección:** `tenants`
   * **Campo 1:** `name` (Ascendente)
  * **Alcance:** Colección

### C. Reglas de Seguridad de Cloud Firestore (Firestore Rules)
Para aplicar aislamiento multiempresa en base de datos y evitar inyección de privilegios, acceda a **Build > Firestore Database > Rules** en Firebase Console, reemplace el contenido existente con el siguiente bloque y haga clic en **Publish**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function isSuperAdmin() {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin';
    }

    function isAdminClient() {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['super_admin', 'admin_client'];
    }

    function belongsToTenant(tenantId) {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.tenantId == tenantId;
    }

    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    // USERS COLLECTION
    match /users/{userId} {
      allow read: if isOwner(userId) || isSuperAdmin();
      
      allow create: if isAuthenticated() && isOwner(userId) &&
        (
          (exists(/databases/$(database)/documents/authorized_emails/$(request.auth.token.email)) &&
           request.resource.data.role == get(/databases/$(database)/documents/authorized_emails/$(request.auth.token.email)).data.role &&
           request.resource.data.tenantId == get(/databases/$(database)/documents/authorized_emails/$(request.auth.token.email)).data.tenantId) ||
          (!exists(/databases/$(database)/documents/authorized_emails/$(request.auth.token.email)) &&
           request.resource.data.role == 'user' &&
           request.resource.data.tenantId == '')
        );

      allow update: if isSuperAdmin() || (
        isOwner(userId) &&
        request.resource.data.role == resource.data.role &&
        request.resource.data.tenantId == resource.data.tenantId
      );
      
      allow delete: if isSuperAdmin();
    }

    // AUTHORIZED EMAILS
    match /authorized_emails/{email} {
      allow read: if isAuthenticated();
      allow write: if isSuperAdmin();
    }

    // TENANTS (companies/clients)
    match /tenants/{tenantId} {
      allow read: if isAuthenticated() && (belongsToTenant(tenantId) || isSuperAdmin());
      allow create: if isSuperAdmin();
      allow update: if isAuthenticated() && (belongsToTenant(tenantId) || isSuperAdmin());
      allow delete: if isSuperAdmin();
    }

    // TRAININGS (academia/capacitaciones)
    match /trainings/{trainingId} {
      allow read: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
      allow create: if isAdminClient() && (belongsToTenant(request.resource.data.tenantId) || isSuperAdmin());
      allow update: if isAdminClient() && 
                    (belongsToTenant(resource.data.tenantId) || isSuperAdmin()) && 
                    (belongsToTenant(request.resource.data.tenantId) || isSuperAdmin());
      allow delete: if isSuperAdmin();
    }

    // ONBOARDING CHECKLISTS
    match /onboarding_checklists/{checklistId} {
      allow read: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
      allow create: if isAdminClient() && (belongsToTenant(request.resource.data.tenantId) || isSuperAdmin());
      allow update: if isAdminClient() && 
                    (belongsToTenant(resource.data.tenantId) || isSuperAdmin()) && 
                    (belongsToTenant(request.resource.data.tenantId) || isSuperAdmin());
      allow delete: if isSuperAdmin();
    }

    // MEETINGS (bitácora)
    match /meetings/{meetingId} {
      allow read: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
      allow create: if isAdminClient() && (belongsToTenant(request.resource.data.tenantId) || isSuperAdmin());
      allow update: if isAdminClient() && 
                    (belongsToTenant(resource.data.tenantId) || isSuperAdmin()) && 
                    (belongsToTenant(request.resource.data.tenantId) || isSuperAdmin());
      allow delete: if isSuperAdmin();
    }

    // REPORTS
    match /reports/{reportId} {
      allow read: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
      allow create: if isAdminClient() && (belongsToTenant(request.resource.data.tenantId) || isSuperAdmin());
      allow update: if isSuperAdmin();
      allow delete: if isSuperAdmin();
    }

    // CERTIFICATES
    match /certificates/{certId} {
      allow read: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
      allow create: if isAdminClient() && (belongsToTenant(request.resource.data.tenantId) || isSuperAdmin());
      allow update: if isSuperAdmin();
      allow delete: if isSuperAdmin();
    }

    // DEMO REQUESTS (public lead capture form)
    match /demo_requests/{requestId} {
      allow create: if
        request.resource.data.keys().hasAll(['name', 'email', 'timestamp']) &&
        request.resource.data.name is string &&
        request.resource.data.name.size() >= 2 &&
        request.resource.data.name.size() <= 100 &&
        request.resource.data.email is string &&
        request.resource.data.email.size() >= 5 &&
        request.resource.data.email.size() <= 200 &&
        (!('company' in request.resource.data) || request.resource.data.company.size() <= 200);
      allow read, update, delete: if isSuperAdmin();
    }

    // DENY EVERYTHING ELSE
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### D. Reglas de Seguridad de Firebase Storage (Storage Rules)
Si utiliza Firebase Storage para almacenar evidencias, archivos o certificados de capacitaciones en producción, acceda a **Build > Storage > Rules** en Firebase Console, reemplace la configuración con este bloque y haga clic en **Publish**:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 🚢 5. Plan de Despliegue Paso a Paso (Go-Live)

Cuando toda la configuración anterior esté lista, se procede al lanzamiento:

1. **Fusión en Git:**
   Asegurarse de integrar la rama probada con la rama principal:
   ```bash
   git checkout main
   git merge pr/normalizacion-y-pruebas
   git push origin main
   ```
2. **Monitoreo de Compilación (Vercel Build Logs):**
   * Abrir el panel de Vercel y hacer clic en el despliegue activo para ver los logs en vivo.
   * Verificar que la fase de generación estática (`next build`) termine con éxito y que se generen los archivos optimizados.
3. **Validación del Sitio Vivo:**
   * Entrar a la URL de producción (`https://compliance-pro.cl` o la URL por defecto de Vercel).
   * Probar el inicio de sesión con una cuenta de Super Admin (verificando que esté whitelistada en las variables de entorno).
   * Abrir la consola del desarrollador (F12) en el navegador y constatar que no existan errores de red (código HTTP 400 o 403) provenientes de Firebase.
