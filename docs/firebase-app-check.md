# Firebase App Check — Guía de Configuración

## ¿Qué es?

Firebase App Check protege tus APIs de Firebase contra abusos, verificando que las solicitudes provienen de tu aplicación legítima (no de scripts automatizados, bots o atacantes).

## ¿Por qué es necesario?

Sin App Check, cualquier persona con tu API key pública puede:
- Leer/escribir en Firestore usando las reglas de seguridad
- Consumir tu cuota de Firebase (facturación)
- Automatizar spam en colecciones como `demo_requests`

## Pasos de configuración

### 1. Habilitar en Firebase Console

```
Firebase Console → Compliance Pro → App Check → Register
```

- Seleccionar **reCAPTCHA Enterprise** como proveedor
- Copiar el `siteKey` generado

### 2. Configurar en la app

```typescript
// lib/firebase.ts — Agregar después de initializeApp()
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';

// Solo en producción
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
    initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(
            process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!
        ),
        isTokenAutoRefreshEnabled: true,
    });
}
```

### 3. Variables de entorno

```bash
# .env.local
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=your-recaptcha-site-key
```

### 4. Habilitar enforcement en Firebase Console

```
App Check → APIs → Firestore → Enforce
```

> ⚠️ **IMPORTANTE**: Habilitar enforcement DESPUÉS de deployar el código con App Check.
> Si lo habilitas antes, la app actual dejará de funcionar.

### 5. Debug tokens (desarrollo local)

```typescript
// Solo en desarrollo
if (process.env.NODE_ENV === 'development') {
    (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}
```
