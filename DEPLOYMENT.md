# 🚀 Guía de Deployment - Compliance Pro

## Deployment en Vercel (Recomendado)

### Paso 1: Preparar el Proyecto en Vercel

1. Ve a [vercel.com](https://vercel.com) e inicia sesión con tu cuenta de GitHub
2. Click en **"Add New Project"**
3. Importa el repositorio `kvil2025/compliance`
4. Vercel detectará automáticamente que es un proyecto Next.js

### Paso 2: Configurar Variables de Entorno

En la sección de **Environment Variables**, agrega las siguientes variables:

#### Variables de Firebase (REQUERIDAS)

```
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

**IMPORTANTE**: Obtén estos valores de tu Firebase Console → Project Settings → General

#### Variables de Aplicación (REQUERIDAS)

```
NEXT_PUBLIC_APP_URL=https://tu-dominio.vercel.app
NEXT_PUBLIC_COMPANY_NAME=Ávila Elgueta
```

#### Variables de Seguridad (REQUERIDAS)

```
ENCRYPTION_KEY=dummyencryptionkey1234567890abcdef
JWT_SECRET=dummyjwtsecret1234567890abcdefgh
```

#### Variables Opcionales (Google Drive, Vimeo)

```
GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=tu-client-secret
GOOGLE_DRIVE_API_KEY=tu-drive-api-key
VIMEO_ACCESS_TOKEN=tu-vimeo-token
```

### Paso 3: Configurar Firebase para Producción

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto `compliance-a7928`
3. Ve a **Authentication > Settings > Authorized domains**
4. Agrega tu dominio de Vercel: `tu-app.vercel.app`

### Paso 4: Deploy

1. Click en **"Deploy"**
2. Espera a que Vercel construya y despliegue tu aplicación (2-3 minutos)
3. Una vez completado, obtendrás una URL como: `https://compliance-xxx.vercel.app`

### Paso 5: Verificar el Deployment

1. Abre la URL de tu aplicación
2. Verifica que la landing page cargue correctamente
3. Intenta iniciar sesión con Google
4. Navega por los módulos del dashboard

## 🔧 Configuración Adicional

### Dominio Personalizado

1. En Vercel, ve a **Settings > Domains**
2. Agrega tu dominio personalizado (ej: `compliance.tuempresa.cl`)
3. Configura los DNS según las instrucciones de Vercel
4. Actualiza `NEXT_PUBLIC_APP_URL` con tu nuevo dominio
5. Agrega el dominio a Firebase Authorized Domains

### Reglas de Seguridad de Firestore

Asegúrate de tener estas reglas configuradas en Firebase:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to check tenant access
    function belongsToTenant(tenantId) {
      return isAuthenticated() && 
             request.auth.token.tenantId == tenantId;
    }
    
    // Users collection
    match /users/{userId} {
      allow read, write: if isAuthenticated() && request.auth.uid == userId;
    }
    
    // Trainings collection
    match /trainings/{trainingId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }
    
    // Evaluations collection
    match /evaluations/{evaluationId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }
    
    // Meetings collection
    match /meetings/{meetingId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }
    
    // Documents collection
    match /documents/{documentId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }
  }
}
```

### Reglas de Storage

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

## 📊 Monitoreo

### Vercel Analytics

1. Ve a tu proyecto en Vercel
2. Click en **Analytics** para ver:
   - Visitas
   - Rendimiento
   - Errores
   - Web Vitals

### Firebase Analytics

1. Ve a Firebase Console
2. Click en **Analytics** para ver:
   - Usuarios activos
   - Eventos
   - Conversiones

## 🐛 Troubleshooting

### Error: "Firebase: Error (auth/unauthorized-domain)"

**Solución**: Agrega tu dominio de Vercel a Firebase Authorized Domains

### Error: "Failed to load environment variables"

**Solución**: Verifica que todas las variables de entorno estén configuradas en Vercel

### Error de Build

**Solución**:

1. Verifica que `package.json` tenga todos los scripts necesarios
2. Revisa los logs de build en Vercel
3. Asegúrate de que no haya errores de TypeScript

### Certificados no se generan

**Solución**:

1. Verifica que `html2canvas` y `jspdf` estén instalados
2. Revisa la consola del navegador para errores
3. Asegúrate de que el componente Certificate esté renderizado correctamente

## 🔄 Actualizaciones

Para actualizar tu aplicación:

1. Haz cambios en tu código local
2. Commit y push a GitHub:

   ```bash
   git add .
   git commit -m "Descripción de cambios"
   git push origin main
   ```

3. Vercel desplegará automáticamente los cambios

## 📱 URLs Importantes

- **Aplicación**: <https://tu-app.vercel.app>
- **Vercel Dashboard**: <https://vercel.com/dashboard>
- **Firebase Console**: <https://console.firebase.google.com/>
- **GitHub Repo**: <https://github.com/kvil2025/compliance>

## ✅ Checklist de Deployment

- [ ] Código subido a GitHub
- [ ] Proyecto importado en Vercel
- [ ] Variables de entorno configuradas
- [ ] Dominio agregado a Firebase Authorized Domains
- [ ] Reglas de Firestore configuradas
- [ ] Reglas de Storage configuradas
- [ ] Primer deployment exitoso
- [ ] Login con Google funciona
- [ ] Todos los módulos cargan correctamente
- [ ] Certificados se generan correctamente
- [ ] PDFs se exportan correctamente

---

¡Tu aplicación está lista para producción! 🎉
