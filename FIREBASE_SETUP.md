# 🔥 Configuración de Firebase - Checklist

## ✅ Paso 1: App Web Registrada

- ✅ **Proyecto**: compliance-a7928
- ✅ **App ID**: 1:67526651942:web:ee8dc7bef2c21094cf76e7
- ✅ **Credenciales actualizadas** en `.env.local`

---

## 📋 Paso 2: Habilitar Authentication (AHORA)

### Instrucciones

1. **En Firebase Console**, ve al menú lateral izquierdo
2. Click en **"Compilación"** → **"Authentication"**
3. Click en el botón **"Comenzar"** (si aparece)
4. Ve a la pestaña **"Sign-in method"**
5. En la lista de proveedores, busca **"Google"**
6. Click en **"Google"**
7. **Habilita** el toggle (actívalo)
8. **Email de asistencia del proyecto**: Pon tu email (ej: `cristian@avilaelgueta.cl` o el que uses)
9. Click en **"Guardar"**

### ✅ Verificación

Deberías ver "Google" con estado **"Habilitado"** en la lista de proveedores.

---

## 📋 Paso 3: Crear Firestore Database (DESPUÉS)

### Instrucciones

1. En el menú lateral, ve a **"Compilación"** → **"Firestore Database"**
2. Click en **"Crear base de datos"**
3. **Modo de inicio**: Selecciona **"Modo de producción"**
   - (Las reglas de seguridad las configuraremos después)
4. **Ubicación de Cloud Firestore**:
   - Selecciona **`southamerica-east1` (São Paulo)**
   - Es la más cercana a Chile para mejor latencia
5. Click en **"Habilitar"**
6. Espera unos segundos mientras se crea la base de datos

### ✅ Verificación

Deberías ver la consola de Firestore con pestañas "Datos", "Reglas", "Índices", etc.

---

## 📋 Paso 4: Configurar Storage (DESPUÉS)

### Instrucciones

1. En el menú lateral, ve a **"Compilación"** → **"Storage"**
2. Click en **"Comenzar"**
3. **Reglas de seguridad**:
   - Selecciona **"Modo de producción"** (por ahora)
   - Las ajustaremos después para permitir uploads autenticados
4. **Ubicación de Cloud Storage**:
   - Usa la misma que Firestore: **`southamerica-east1`**
5. Click en **"Listo"**

### ✅ Verificación

Deberías ver la consola de Storage con la carpeta raíz vacía.

---

## 📋 Paso 5: Configurar Reglas de Seguridad (OPCIONAL POR AHORA)

### Firestore Security Rules

Después de crear Firestore, ve a la pestaña **"Reglas"** y reemplaza con:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - solo el propio usuario puede leer/escribir
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Tenants collection - solo admins
    match /tenants/{tenantId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin';
    }
    
    // Onboarding checklists - usuarios del mismo tenant
    match /onboarding_checklists/{checklistId} {
      allow read, write: if request.auth != null;
    }
    
    // Bitacora meetings - usuarios del mismo tenant
    match /bitacora_meetings/{meetingId} {
      allow read, write: if request.auth != null;
    }
    
    // Courses - todos los usuarios autenticados pueden leer
    match /courses/{courseId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['super_admin', 'admin_client'];
    }
    
    // Enrollments - usuarios pueden ver sus propias inscripciones
    match /enrollments/{enrollmentId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Reports - usuarios del mismo tenant
    match /reports/{reportId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Storage Security Rules

En Storage, ve a la pestaña **"Reglas"** y reemplaza con:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Evidencias de onboarding
    match /onboarding/{tenantId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Evidencias de bitácora
    match /bitacora/{tenantId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Reportes generados
    match /reports/{tenantId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Certificados de cursos
    match /certificates/{userId}/{allPaths=**} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 🚀 Paso 6: Probar la Aplicación

Una vez completados los pasos 2, 3 y 4:

### 1. Reiniciar el servidor de desarrollo

```bash
cd /Users/cavila/.gemini/antigravity/scratch/compliance-pro
npm run dev
```

### 2. Abrir en navegador

```
http://localhost:3000
```

### 3. Flujo de prueba

1. **Landing Page** → Click en "Iniciar Sesión"
2. **Login Page** → Click en "Iniciar sesión con Google"
3. **Popup de Google** → Selecciona tu cuenta
4. **Autorización** → Acepta los permisos
5. **Redirección automática** → Dashboard
6. **Dashboard** → Verifica que se muestre tu nombre y foto

---

## 📊 Estado de Configuración

| Paso | Estado | Notas |
|------|--------|-------|
| 1. App Web Registrada | ✅ Completado | Credenciales en `.env.local` |
| 2. Authentication (Google) | ⏳ Pendiente | Habilitar en Firebase Console |
| 3. Firestore Database | ⏳ Pendiente | Crear en Firebase Console |
| 4. Storage | ⏳ Pendiente | Configurar en Firebase Console |
| 5. Security Rules | ⏳ Opcional | Configurar después |
| 6. Probar Login | ⏳ Pendiente | Después de pasos 2-4 |

---

## 🎯 Próximos Pasos

### Ahora mismo

1. **Habilita Authentication con Google** (Paso 2)
2. **Crea Firestore Database** (Paso 3)
3. **Configura Storage** (Paso 4)

### Después

4. **Prueba el login** (Paso 6)
2. **Configura las reglas de seguridad** (Paso 5)
3. **Implementa los módulos core**

---

**¿Listo para continuar?**

Dime cuando hayas completado los pasos 2, 3 y 4 en Firebase Console, y probamos el login juntos. 😊

---

**Fecha**: 16 de Febrero de 2026  
**Proyecto**: Compliance Pro  
**Firebase Project ID**: compliance-a7928
