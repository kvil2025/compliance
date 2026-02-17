# Guía de Configuración - Compliance Pro

## 📋 Requisitos Previos

- Cuenta de Google Cloud Platform
- Cuenta de Firebase
- Node.js 18+ instalado
- npm instalado

## 🔧 Configuración Paso a Paso

### 1. Configurar Firebase Project

#### 1.1 Crear Proyecto en Firebase Console

1. Ir a [Firebase Console](https://console.firebase.google.com/)
2. Click en "Agregar proyecto"
3. Nombre del proyecto: `compliance-pro-avila-elgueta`
4. Habilitar Google Analytics (opcional)
5. Click en "Crear proyecto"

#### 1.2 Configurar Authentication

1. En el menú lateral, ir a **Authentication**
2. Click en "Comenzar"
3. En la pestaña "Sign-in method":
   - Habilitar **Google**
   - Configurar nombre del proyecto y email de soporte
   - Click en "Guardar"

#### 1.3 Configurar Firestore Database

1. En el menú lateral, ir a **Firestore Database**
2. Click en "Crear base de datos"
3. Seleccionar modo: **Producción**
4. Ubicación: `us-east1` (o la más cercana)
5. Click en "Habilitar"

#### 1.4 Configurar Storage

1. En el menú lateral, ir a **Storage**
2. Click en "Comenzar"
3. Aceptar las reglas de seguridad predeterminadas
4. Click en "Listo"

#### 1.5 Obtener Credenciales de Firebase

1. En el menú lateral, ir a **Configuración del proyecto** (ícono de engranaje)
2. En la sección "Tus apps", click en el ícono **</>** (Web)
3. Registrar app:
   - Nombre: `Compliance Pro Web`
   - Habilitar Firebase Hosting (opcional)
4. Copiar las credenciales de configuración:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "compliance-pro-....firebaseapp.com",
  projectId: "compliance-pro-...",
  storageBucket: "compliance-pro-....appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:..."
};
```

1. Guardar estas credenciales (las usaremos en el `.env.local`)

### 2. Configurar Google Cloud Platform

#### 2.1 Habilitar Google Drive API

1. Ir a [Google Cloud Console](https://console.cloud.google.com/)
2. Seleccionar el proyecto de Firebase (se crea automáticamente)
3. En el menú, ir a **APIs y servicios** > **Biblioteca**
4. Buscar "Google Drive API"
5. Click en "Habilitar"

#### 2.2 Habilitar Google Docs API

1. En la misma biblioteca de APIs
2. Buscar "Google Docs API"
3. Click en "Habilitar"

#### 2.3 Configurar OAuth Consent Screen

1. Ir a **APIs y servicios** > **Pantalla de consentimiento de OAuth**
2. Seleccionar tipo: **Interno** (si es para organización) o **Externo**
3. Completar información:
   - Nombre de la aplicación: `Compliance Pro`
   - Email de soporte: tu email
   - Logo (opcional)
   - Dominio autorizado: tu dominio
4. Agregar scopes:
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/documents`
5. Click en "Guardar y continuar"

#### 2.4 Crear Credenciales OAuth 2.0

1. Ir a **APIs y servicios** > **Credenciales**
2. Click en "Crear credenciales" > "ID de cliente de OAuth 2.0"
3. Tipo de aplicación: **Aplicación web**
4. Nombre: `Compliance Pro Web Client`
5. Orígenes autorizados de JavaScript:
   - `http://localhost:3000` (desarrollo)
   - `https://tu-dominio.com` (producción)
6. URIs de redirección autorizadas:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://tu-dominio.com/api/auth/callback/google`
7. Click en "Crear"
8. **Guardar** el Client ID y Client Secret

#### 2.5 Crear Service Account (para Cloud Functions)

1. En **Credenciales**, click en "Crear credenciales" > "Cuenta de servicio"
2. Nombre: `compliance-pro-service`
3. Rol: **Editor** (o permisos específicos)
4. Click en "Listo"
5. Click en la cuenta de servicio creada
6. Ir a la pestaña "Claves"
7. Click en "Agregar clave" > "Crear clave nueva"
8. Tipo: **JSON**
9. Click en "Crear"
10. **Guardar el archivo JSON** de forma segura

### 3. Configurar Variables de Entorno

#### 3.1 Crear archivo `.env.local`

En la raíz del proyecto, crear el archivo `.env.local`:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=compliance-pro-....firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=compliance-pro-...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=compliance-pro-....appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:...

# Google Cloud Configuration
GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=tu-client-secret
GOOGLE_DRIVE_API_KEY=tu-drive-api-key

# Vimeo Configuration (opcional por ahora)
VIMEO_ACCESS_TOKEN=

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_COMPANY_NAME=Ávila Elgueta

# Security
ENCRYPTION_KEY=genera-una-clave-aleatoria-segura-aqui
JWT_SECRET=genera-otro-secreto-aleatorio-aqui
```

#### 3.2 Generar claves de seguridad

En la terminal, ejecutar:

```bash
# Generar ENCRYPTION_KEY
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generar JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copiar los resultados en el `.env.local`

### 4. Configurar Firestore Security Rules

#### 4.1 Reglas de Seguridad

En Firebase Console, ir a **Firestore Database** > **Reglas**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['super_admin', 'admin_client'];
    }
    
    function isSuperAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin';
    }
    
    function belongsToTenant(tenantId) {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.tenantId == tenantId;
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isAdmin());
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && (request.auth.uid == userId || isAdmin());
      allow delete: if isSuperAdmin();
    }
    
    // Tenants collection
    match /tenants/{tenantId} {
      allow read: if isAuthenticated() && (belongsToTenant(tenantId) || isSuperAdmin());
      allow write: if isSuperAdmin();
    }
    
    // Onboarding checklists
    match /onboarding_checklists/{checklistId} {
      allow read: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
      allow write: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
    }
    
    // Meetings (Bitácora)
    match /meetings/{meetingId} {
      allow read: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
      allow write: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
    }
    
    // Courses (Academia)
    match /courses/{courseId} {
      allow read: if isAuthenticated();
      allow write: if isSuperAdmin();
    }
    
    // Enrollments
    match /enrollments/{enrollmentId} {
      allow read: if isAuthenticated() && (request.auth.uid == resource.data.userId || isAdmin());
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && (request.auth.uid == resource.data.userId || isAdmin());
      allow delete: if isSuperAdmin();
    }
    
    // Reports
    match /reports/{reportId} {
      allow read: if isAuthenticated() && (belongsToTenant(resource.data.tenantId) || isSuperAdmin());
      allow write: if isAdmin();
    }
    
    // Notifications
    match /notifications/{notificationId} {
      allow read: if isAuthenticated() && request.auth.uid == resource.data.userId;
      allow write: if isAdmin();
    }
  }
}
```

Click en "Publicar"

#### 4.2 Reglas de Storage

En Firebase Console, ir a **Storage** > **Reglas**:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isAuthenticated() && 
             firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role in ['super_admin', 'admin_client'];
    }
    
    // Evidencias de onboarding
    match /onboarding/{tenantId}/{allPaths=**} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }
    
    // Evidencias de bitácora
    match /bitacora/{tenantId}/{allPaths=**} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }
    
    // Certificados
    match /certificates/{userId}/{allPaths=**} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isAdmin());
      allow write: if isAdmin();
    }
    
    // Reportes
    match /reports/{tenantId}/{allPaths=**} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }
  }
}
```

Click en "Publicar"

### 5. Configurar Google Drive

#### 5.1 Crear Carpeta Raíz

1. Ir a [Google Drive](https://drive.google.com/)
2. Crear carpeta: `Compliance Pro - Ávila Elgueta`
3. Compartir con la Service Account email:
   - `compliance-pro-service@....iam.gserviceaccount.com`
   - Permisos: **Editor**
4. Copiar el ID de la carpeta (está en la URL):
   - `https://drive.google.com/drive/folders/[FOLDER_ID]`

#### 5.2 Guardar Folder ID

Agregar al `.env.local`:

```bash
GOOGLE_DRIVE_ROOT_FOLDER_ID=tu-folder-id-aqui
```

### 6. Configurar Vimeo (Opcional - para Academia)

#### 6.1 Crear cuenta Vimeo

1. Ir a [Vimeo](https://vimeo.com/)
2. Crear cuenta o iniciar sesión

#### 6.2 Generar Access Token

1. Ir a [Vimeo Developer](https://developer.vimeo.com/)
2. Click en "Create an app"
3. Completar información de la app
4. En la app creada, ir a "Authentication"
5. Generar un "Personal Access Token"
6. Scopes necesarios:
   - `private` - Ver videos privados
   - `video_files` - Acceder a archivos de video
7. Copiar el token

#### 6.3 Guardar en .env.local

```bash
VIMEO_ACCESS_TOKEN=tu-vimeo-token-aqui
```

### 7. Inicializar Firebase CLI (Opcional - para deploy)

```bash
# Instalar Firebase CLI globalmente
npm install -g firebase-tools

# Login
firebase login

# Inicializar proyecto
firebase init

# Seleccionar:
# - Firestore
# - Functions
# - Hosting
# - Storage

# Seleccionar proyecto existente
# Seguir las instrucciones
```

### 8. Verificar Configuración

#### 8.1 Verificar archivo .env.local

```bash
cat .env.local
```

Asegurarse de que todas las variables estén configuradas.

#### 8.2 Ejecutar aplicación en desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

#### 8.3 Probar autenticación

1. Click en "Iniciar Sesión"
2. Seleccionar cuenta de Google
3. Verificar que redirija al dashboard

### 9. Configurar Usuarios Autorizados

#### 9.1 Whitelist de emails

En Firestore, crear colección `authorized_emails`:

```javascript
// Documento: romina@avilaelgueta.cl
{
  email: "romina@avilaelgueta.cl",
  role: "admin_client",
  tenantId: "tenant_001",
  active: true
}

// Documento: carlos@avilaelgueta.cl
{
  email: "carlos@avilaelgueta.cl",
  role: "super_admin",
  tenantId: "",
  active: true
}
```

#### 9.2 Modificar AuthContext para validar whitelist

(Esto se implementará en la siguiente fase)

### 10. Próximos Pasos

- [ ] Crear tenants de prueba en Firestore
- [ ] Configurar estructura de carpetas en Google Drive
- [ ] Subir videos de capacitación a Vimeo
- [ ] Crear templates de reportes en Google Docs
- [ ] Implementar módulos restantes

## 🆘 Troubleshooting

### Error: "Firebase: Error (auth/unauthorized-domain)"

**Solución**: Agregar el dominio a los dominios autorizados en Firebase Console > Authentication > Settings > Authorized domains

### Error: "Google Drive API has not been used"

**Solución**: Habilitar Google Drive API en Google Cloud Console

### Error: "Access denied" en Google Drive

**Solución**: Verificar que la carpeta esté compartida con la Service Account

### Error: "Invalid OAuth client"

**Solución**: Verificar que las URIs de redirección estén correctamente configuradas en Google Cloud Console

## 📞 Soporte

Para cualquier duda o problema, contactar a:

- **Email**: <soporte@avilaelgueta.cl>
- **Desarrollador**: Carlos Ávila

---

*Última actualización: Febrero 2026*
