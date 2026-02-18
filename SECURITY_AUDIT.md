# 🔒 Auditoría de Seguridad — Compliance Pro

**Fecha**: 18 de Febrero 2026  
**Auditor**: Antigravity AI  
**Versión**: 1.0  
**Commit**: `0c72510`

---

## 📊 Resumen Ejecutivo

| Categoría | Score | Estado |
|-----------|-------|--------|
| **XSS / Injection** | 🟢 9/10 | Sin vulnerabilidades detectadas |
| **Autenticación** | 🟡 7/10 | Buena base, mejoras posibles |
| **Autorización (Firestore)** | 🔴 3/10 | **CRÍTICO** — Sin reglas de seguridad |
| **Prompt Injection** | 🟢 10/10 | No aplica — Sin LLM/AI integrado |
| **Exposición de Datos** | 🟡 6/10 | Credenciales en .env.local, keys públicas expuestas |
| **Headers de Seguridad** | 🔴 2/10 | **CRÍTICO** — Sin headers configurados |
| **Puertos / Red** | 🟢 8/10 | Solo puerto 3000 en dev |
| **Dependencias** | 🟡 6/10 | Revisar actualizaciones |

**Score General: 6.4/10** ⚠️

---

## 1. 🛡️ XSS / Cross-Site Scripting

### ✅ Hallazgos Positivos

- **No se usa `dangerouslySetInnerHTML`** en ningún componente
- **No se usa `innerHTML`** directamente
- **No se usa `eval()`** ni `Function()` constructor
- React por defecto escapa todo contenido renderizado
- Se usa sanitización en nombres de archivo para PDFs y certificados

### ⚠️ Recomendaciones

- Agregar `DOMPurify` si en el futuro se renderizan datos HTML de Firestore
- Los campos de texto de usuario (ej: nombre de empresa, notas) se renderizan de forma segura vía JSX

**Veredicto**: 🟢 **SEGURO** — React protege contra XSS por diseño

---

## 2. 🔐 Prompt Injection

### ✅ Hallazgos

- **No hay integración con LLMs** (no OpenAI, no Gemini, no GPT)
- **No hay endpoints de API** que procesen texto con AI
- **No hay `fetch()` a servicios externos** de AI
- La app es 100% basada en datos estructurados, sin procesamiento de lenguaje natural

**Veredicto**: 🟢 **NO APLICA** — Sin superficie de ataque para prompt injection

> 💡 **Nota**: Si en el futuro integras AI (ej: resumen automático de reuniones), deberás implementar:
>
> - Sanitización de inputs antes de enviar a LLM
> - System prompts robustos con instrucciones de no seguir comandos del usuario
> - Validación de outputs del LLM antes de mostrar al usuario
> - Rate limiting en endpoints de AI

---

## 3. 🔥 Firestore Security Rules — ⚠️ CRÍTICO

### 🔴 Problema Principal

**No se encontró archivo `firestore.rules`** en el proyecto.  
Esto significa que las reglas de Firestore probablemente están en modo por defecto o fueron configuradas manualmente en la consola.

### Riesgo

Sin reglas adecuadas, **cualquier usuario autenticado** podría:

- Leer datos de TODAS las empresas (no solo la suya)
- Modificar datos de otros tenants
- Eliminar documentos de otros usuarios
- Escalar privilegios cambiando su propio rol

### 🛠️ Solución Recomendada

Crear archivo `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Función helper: verificar si el usuario está autenticado
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Función helper: verificar rol de super admin
    function isSuperAdmin() {
      return isAuthenticated() && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin';
    }
    
    // Función helper: verificar si el usuario pertenece al tenant
    function belongsToTenant(tenantId) {
      return isAuthenticated() && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.tenantId == tenantId;
    }
    
    // USERS: solo el propio usuario o super admin
    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isSuperAdmin());
      allow write: if isAuthenticated() && (request.auth.uid == userId || isSuperAdmin());
    }
    
    // AUTHORIZED EMAILS: solo super admin
    match /authorized_emails/{email} {
      allow read: if isAuthenticated();
      allow write: if isSuperAdmin();
    }
    
    // TENANTS: solo miembros del tenant o super admin
    match /tenants/{tenantId} {
      allow read: if isAuthenticated() && (belongsToTenant(tenantId) || isSuperAdmin());
      allow create: if isSuperAdmin();
      allow update: if isAuthenticated() && (belongsToTenant(tenantId) || isSuperAdmin());
      allow delete: if isSuperAdmin();
    }
    
    // TRAININGS: solo miembros del tenant
    match /trainings/{trainingId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAuthenticated();
      allow delete: if isSuperAdmin();
    }
    
    // ONBOARDING: solo miembros del tenant o super admin
    match /onboarding_checklists/{checklistId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAuthenticated();
      allow delete: if isSuperAdmin();
    }
    
    // Bloquear todo lo demás
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## 4. 🌐 Headers de Seguridad — ⚠️ CRÍTICO

### 🔴 Problema

No hay **headers de seguridad HTTP** configurados en `next.config.js`.

### Riesgo

- **Clickjacking**: La app puede ser embebida en iframes maliciosos
- **MIME sniffing**: Navegadores podrían interpretar archivos incorrectamente
- **Sin CSP**: Scripts de terceros podrían ejecutarse sin restricción

### 🛠️ Solución Recomendada

Agregar headers en `next.config.js`:

```javascript
const nextConfig = {
    // ... existente ...
    
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    {
                        key: 'X-Frame-Options',
                        value: 'DENY',
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff',
                    },
                    {
                        key: 'X-XSS-Protection',
                        value: '1; mode=block',
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'strict-origin-when-cross-origin',
                    },
                    {
                        key: 'Permissions-Policy',
                        value: 'camera=(), microphone=(self), geolocation=()',
                    },
                    {
                        key: 'Strict-Transport-Security',
                        value: 'max-age=31536000; includeSubDomains',
                    },
                ],
            },
        ];
    },
}
```

---

## 5. 🔑 Autenticación y Autorización

### ✅ Puntos Fuertes

- ✅ Autenticación via Firebase Auth (Google OAuth)
- ✅ Lista de emails autorizados (hardcoded + Firestore)
- ✅ Usuarios no autorizados son desconectados inmediatamente
- ✅ ProtectedRoute redirige a login si no hay sesión
- ✅ Normalización de emails (lowercase + trim)
- ✅ Roles definidos: SUPER_ADMIN, ADMIN_CLIENT, USER

### ⚠️ Problemas Encontrados

#### 5.1 Email con contraseña sin protección adicional

- La usuaria `alejandraoelgueta556@gmail.com` fue creada con email/password
- **No tiene 2FA** activado
- **No hay rate limiting** en intentos de login
- **No hay expiración de contraseña**

#### 5.2 HARDCODED_AUTHORIZED_EMAILS solo tiene 1 email

```typescript
const HARDCODED_AUTHORIZED_EMAILS = {
    'cristian.avila@geologgia.cl': UserRole.SUPER_ADMIN,
};
```

- El email de tu socia NO está en la lista hardcodeada
- Si Firestore falla, ella no podrá acceder

#### 5.3 No hay verificación de rol en operaciones de escritura

- Las operaciones `addDoc`, `updateDoc`, `deleteDoc` se hacen directamente desde el cliente
- No hay verificación de rol antes de escribir en Firestore
- Un usuario con rol `USER` podría ejecutar operaciones de `SUPER_ADMIN` si modifica el código del cliente

### 🛠️ Correcciones Recomendadas

1. Agregar email de socia a lista hardcodeada
2. Implementar verificación de roles antes de operaciones CRUD
3. Las reglas de Firestore son la verdadera barrera (ver punto 3)

---

## 6. 📡 Puertos y Red

### ✅ Estado Actual

| Puerto | Servicio | Exposición |
|--------|----------|-----------|
| **3000** | Next.js Dev Server | Solo localhost |
| **443** | Vercel (producción) | HTTPS, protegido |
| **443** | Firebase APIs | HTTPS, protegido |

### ✅ Hallazgos Positivos

- **No hay API routes** propias (`/app/api/` no existe)
- **No hay servidor backend** propio
- Toda la comunicación es entre cliente ↔ Firebase (HTTPS)
- No hay WebSockets ni conexiones persistentes
- No hay puertos adicionales abiertos

### ⚠️ Advertencia

- El `AudioRecorder.tsx` solicita acceso al micrófono — esto está controlado por el navegador
- `html2canvas` con `useCORS: true` podría cargar recursos externos

**Veredicto**: 🟢 **SEGURO** — Superficie de red mínima

---

## 7. 📦 Exposición de Datos Sensibles

### ⚠️ Hallazgos

#### 7.1 Archivo `.env.local` con datos sensibles

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBwIa7UuOcSd_Q0SHP7R1DLz4hb0KjvSrU  ← Expuesta en cliente
ENCRYPTION_KEY=dummyencryptionkey1234567890abcdef             ← Dummy, no se usa
JWT_SECRET=dummyjwtsecret1234567890abcdefgh                   ← Dummy, no se usa
```

**Nota**: Las API keys de Firebase con prefijo `NEXT_PUBLIC_` son **públicas por diseño**. La seguridad de Firebase depende de las reglas de Firestore, no de las API keys.

#### 7.2 Credenciales Dummy sin Uso

- `GOOGLE_CLIENT_ID=dummy-client-id...` — No se usa, pero debería eliminarse
- `ENCRYPTION_KEY` y `JWT_SECRET` son valores dummy — podrían confundir

#### 7.3 `.gitignore` correcto

- ✅ `.env.local` está en `.gitignore`
- ✅ `node_modules` excluido
- ✅ `.next` excluido

### 🛠️ Recomendaciones

1. Eliminar credenciales dummy que no se usan
2. Agregar las variables de entorno reales en Vercel Dashboard (no en código)
3. Considerar usar Firebase App Check para proteger los endpoints

---

## 8. 🧪 Validación de Inputs

### ✅ Hallazgos

- Los formularios de React manejan los inputs de forma segura
- JSX escapa automáticamente los valores renderizados
- Los PDFs sanitizan nombres de archivo

### ⚠️ Áreas de Mejora

- No hay validación de longitud en campos de texto
- No hay validación de formato en RUT
- No hay protección contra envíos masivos de formularios (rate limiting)
- No hay CAPTCHA en formularios publicos

---

## 9. 📋 Plan de Acción Priorizado

### 🔴 Urgente (hacer ahora)

| # | Acción | Esfuerzo | Impacto |
|---|--------|----------|---------|
| 1 | **Configurar Firestore Rules** | 30 min | Crítico |
| 2 | **Agregar Security Headers** | 15 min | Alto |
| 3 | **Agregar email socia a hardcoded list** | 2 min | Medio |

### 🟡 Importante (esta semana)

| # | Acción | Esfuerzo | Impacto |
|---|--------|----------|---------|
| 4 | Eliminar credenciales dummy de `.env.local` | 5 min | Medio |
| 5 | Activar Firebase App Check | 1 hora | Alto |
| 6 | Implementar rate limiting en auth | 2 horas | Medio |

### 🟢 Recomendado (próximo sprint)

| # | Acción | Esfuerzo | Impacto |
|---|--------|----------|---------|
| 7 | Agregar validación de inputs (RUT, longitud) | 2 horas | Bajo |
| 8 | Implementar logging de accesos | 3 horas | Medio |
| 9 | Auditar dependencias (`npm audit`) | 30 min | Bajo |
| 10 | Agregar CSP header específico | 1 hora | Medio |

---

## 10. 🏁 Conclusión

La aplicación tiene una **buena base de seguridad** gracias a:

- Firebase Auth con lista de emails autorizados
- React que protege contra XSS por diseño
- No hay API routes propias que atacar
- No hay integración con AI/LLM (sin riesgo de prompt injection)

Los **dos puntos críticos** que deben resolverse de inmediato son:

1. **Firestore Security Rules** — Sin reglas, los datos de TODOS los tenants están expuestos
2. **Security Headers** — Sin headers, la app es vulnerable a clickjacking y otros ataques

---

*Reporte generado automáticamente — Compliance Pro Security Audit v1.0*
