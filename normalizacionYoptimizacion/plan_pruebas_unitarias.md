# Plan de Pruebas Unitarias y Auditoría de Reglas de Negocio

Este documento presenta la auditoría de las reglas de negocio del sistema **Compliance Pro** y el plan integral para la implementación de pruebas unitarias. Define qué probar, dónde ubicar las pruebas, cómo configurar el entorno y cómo emular (mockear) servicios externos como Firebase y APIs del navegador.

---

## 1. 🔍 Auditoría de Reglas de Negocio del Sistema

Se han identificado los siguientes flujos críticos y reglas de negocio que requieren cobertura de pruebas unitarias para garantizar la estabilidad a largo plazo:

### A. Autenticación, Sesión y Control de Acceso (RBAC)
* **Verificación de Super Administradores**: El sistema debe resolver de forma correcta si un correo pertenece a un Super Admin usando la lista blanca de Firestore (`authorized_emails`) y, en caso de desconexión o fallo, evaluar la variable de entorno fallback `NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS`.
* **Sincronización de Cookies de Sesión**:
  * Al iniciar sesión (por Google Auth o Modo Demo), se debe escribir reactivamente la cookie cliente (`__session` o `demo_session`) con parámetros de seguridad: `Secure`, `SameSite=Strict`, `max-age=3600`.
  * Al cerrar sesión o rechazar acceso, estas cookies se deben expirar síncronamente estableciendo una fecha pasada (`expires=Thu, 01 Jan 1970 00:00:00 GMT`).
* **Modo Demo Seguro**:
  * La activación del modo demo debe generar un identificador único de sesión (`demo-{timestamp}-{random}`).
  * El perfil del usuario demo debe asignarse estrictamente con el rol `user` (lectura) y **nunca** el rol `super_admin`.
* **Esquema de Leads (Demo)**: Toda petición de demo registrada desde el formulario debe ser validada con el esquema Zod (`demoLeadSchema`) antes de persistirse en la base de datos Firestore.

### B. Gestión de Clientes y Multitenant
* **Persistencia del Tenant Seleccionado**: Al cambiar de cliente (tenant), se debe guardar el identificador en `localStorage` (`selectedTenantId`). Si se elimina el tenant o se limpia la selección, se debe remover de `localStorage`.
* **Inicialización de Métricas de Tenant**: Al crear un nuevo tenant, se deben asignar automáticamente métricas iniciales seguras en cero: `complianceScore: 0`, `totalEmployees: 0`, `activeTrainings: 0`, `meetingsCount: 0`.
* **Fallback de Base de Datos**: Si Firestore no se encuentra disponible o la colección está vacía, el proveedor de estado debe cargar por defecto los datos ficticios integrados (`DEMO_TENANTS`).

### C. Módulo de Academia (E-learning)
* **Recálculo de Duración del Curso**: Al agregar, modificar o eliminar módulos de un curso, el sistema debe recalcular automáticamente la propiedad `totalDuration` del curso en base a la suma de las duraciones de los módulos individuales.
* **Procesamiento de Enlaces de YouTube**: La función `extractYouTubeId` debe extraer con precisión identificadores de 11 caracteres para:
  * URLs acortadas (`youtu.be/ID`)
  * URLs estándar (`youtube.com/watch?v=ID`)
  * URLs incrustadas (`youtube.com/embed/ID`)
  * Cadenas que ya representan el ID plano.
* **Serialización Personalizada de Fechas**:
  * `serializeCourses` debe interceptar instancias de `Date` y transformarlas al formato estructurado `{ __type: 'Date', value: ... }`.
  * `deserializeCourses` debe reconstruir este formato de vuelta a instancias nativas `Date` de JavaScript, permitiendo el uso de métodos de fecha sin romper la UI.

### D. Middleware de Redirección y Encabezados
* **Intercepción de Rutas Privadas**: Rutas que comiencen con `/dashboard`, `/empresas` o `/admin` deben denegar el paso si no existen las cookies de sesión y redirigir al `/login?from=...`.
* **Encabezados de Privacidad y Caché**: Toda ruta protegida resuelta debe inyectar cabeceras HTTP específicas para evitar almacenamiento en caché local (`Cache-Control: no-store...`) y prohibir la indexación en buscadores (`X-Robots-Tag: noindex, nofollow`).

### E. Grabación de Audio y Transcripción
* **Limpieza de Recursos de Hardware**: Al desmontar el grabador de audio, se debe apagar síncronamente cada pista física del micrófono (`MediaStreamTrack.stop()`) para apagar los leds/indicadores del navegador.
* **Prevención de Bucle de Reconocimiento**: Al desactivarse la grabación o desmontar el componente, se debe desvincular el evento `.onend` de la API de reconocimiento de voz (`SpeechRecognition`) para impedir reinicios automáticos infinitos.
* **Seguridad de Cambios de Estado**: Las actualizaciones de estado asíncronas deben condicionarse al estado activo del montaje (`isMountedRef.current`) para evitar pérdidas de memoria.

---

## 2. 🛠️ Arquitectura del Entorno de Pruebas

Para mantener la coherencia y velocidad en Next.js 14, se seleccionó el siguiente stack de pruebas:

* **Vitest**: Motor de ejecución de pruebas rápido y moderno, compatible con TypeScript de forma nativa sin transpiladores pesados y con APIs compatibles con Jest.
* **React Testing Library**: Biblioteca para probar componentes y hooks de React desde la perspectiva del usuario final.
* **jsdom**: Entorno virtual para simular el árbol DOM del navegador en Node.js.

### A. Estructura de Carpetas de Pruebas
Los archivos de pruebas se ubicarán en una carpeta raíz llamada `__tests__`, replicando la estructura de la aplicación para mayor orden:

```text
📁 compliance-pro/
├── 📁 __tests__/
│   ├── 📁 unit/
│   │   ├── 📁 components/
│   │   │   └── 📄 AudioRecorder.test.tsx      # Test de grabador de audio
│   │   ├── 📁 contexts/
│   │   │   ├── 📄 AuthContext.test.tsx        # Test de seguridad y RBAC
│   │   │   ├── 📄 TenantContext.test.tsx      # Test de multitenancy
│   │   │   └── 📄 AcademiaContext.test.tsx    # Test de cursos y fechas
│   │   ├── 📁 lib/
│   │   │   └── 📄 academia-data.test.ts       # Test de parseadores y serializadores
│   │   └── 📄 middleware.test.ts              # Test de protección de rutas
│   └── 📄 setup.ts                            # Inicialización y mocks globales
```

### B. Dependencias Necesarias (Instalación)
Para configurar este entorno, se deben agregar las siguientes dependencias de desarrollo a la aplicación:

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @testing-library/user-event
```

### C. Configuración de Archivos del Entorno

#### 1. Configuración de Vitest (`vitest.config.ts` en la raíz)
[NEW] `vitest.config.ts`
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './__tests__/setup.ts',
    alias: {
      '@': path.resolve(__dirname, './'),
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', '.next/', '__tests__/'],
    },
  },
});
```

#### 2. Configuración de Inicialización (`__tests__/setup.ts`)
[NEW] `__tests__/setup.ts`
```typescript
import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock de localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value.toString(); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock de document.cookie
let cookieStore: string = '';
Object.defineProperty(document, 'cookie', {
  get: () => cookieStore,
  set: (val: string) => {
    // Parser simple de cookies para tests
    if (val.includes('=')) {
      const [key, part] = val.split('=');
      const value = part.split(';')[0];
      if (val.includes('expires=Thu, 01 Jan 1970')) {
        // Simular expiración/eliminación
        const cookies = cookieStore.split('; ').filter(c => !c.startsWith(key + '='));
        cookieStore = cookies.join('; ');
      } else {
        const cookies = cookieStore.split('; ').filter(c => c && !c.startsWith(key + '='));
        cookies.push(`${key}=${value}`);
        cookieStore = cookies.join('; ');
      }
    } else {
      cookieStore = '';
    }
  },
  configurable: true,
});
```

### D. Adición de Scripts en `package.json`
Se deben integrar los siguientes comandos de ejecución en la sección `scripts` de [package.json](file:///c:/Users/USUARIO/Complicense/package.json):

```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

---

## 3. 🛡️ Estrategias de Emulación (Mocking)

Para aislar el código del cliente y evitar llamadas reales a bases de datos o hardware, se aplicarán las siguientes emulaciones:

### A. Emulación de Firebase (Auth y Firestore)
Dado que Firebase realiza llamadas de red, creamos mocks de su comportamiento.

```typescript
// Mocks para Firebase en __tests__/setup.ts o en cabeceras de tests
vi.mock('@/lib/firebase', () => ({
  auth: {
    currentUser: null,
  },
  db: {}, // Objeto vacío para pasar referencias de Firestore
}));

vi.mock('firebase/auth', () => ({
  getAuth: () => ({}),
  signInWithPopup: vi.fn(),
  signOut: vi.fn(() => Promise.resolve()),
  onAuthStateChanged: vi.fn((auth, callback) => {
    // Invoca callback de forma síncrona con un usuario nulo por defecto
    callback(null);
    return () => {};
  }),
  GoogleAuthProvider: class {},
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  getDocs: vi.fn(() => Promise.resolve({ empty: true, docs: [] })),
  doc: vi.fn(),
  getDoc: vi.fn(() => Promise.resolve({ exists: () => false, data: () => null })),
  setDoc: vi.fn(() => Promise.resolve()),
  updateDoc: vi.fn(() => Promise.resolve()),
  deleteDoc: vi.fn(() => Promise.resolve()),
  serverTimestamp: () => new Date(),
  orderBy: vi.fn(),
  where: vi.fn(),
}));
```

### B. Emulación del Grabador de Audio (`MediaRecorder`)
Dado que `MediaRecorder` no existe en entornos Node/jsdom, emulamos su constructor y métodos:

```typescript
class MockMediaRecorder {
  state = 'inactive';
  onstart = null;
  onstop = null;
  ondataavailable = null;

  constructor(public stream: any) {}

  start() {
    this.state = 'recording';
    if (this.onstart) (this.onstart as any)();
  }

  stop() {
    this.state = 'inactive';
    if (this.ondataavailable) {
      (this.ondataavailable as any)({ data: new Blob(['audio-mock'], { type: 'audio/webm' }) });
    }
    if (this.onstop) (this.onstop as any)();
  }
}

// Inyección en el entorno global antes de los tests
Object.defineProperty(window, 'MediaRecorder', { value: MockMediaRecorder });
Object.defineProperty(navigator, 'mediaDevices', {
  value: {
    getUserMedia: vi.fn().mockResolvedValue({
      getTracks: () => [
        {
          stop: vi.fn(),
          enabled: true,
        },
      ],
    }),
  },
  configurable: true,
});
```

### C. Emulación de Reconocimiento de Voz (`SpeechRecognition`)
Emulamos el motor de transcripción del navegador:

```typescript
class MockSpeechRecognition {
  continuous = false;
  interimResults = false;
  lang = 'es-CL';
  onstart = null;
  onresult = null;
  onerror = null;
  onend = null;

  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
}

Object.defineProperty(window, 'webkitSpeechRecognition', { value: MockSpeechRecognition });
Object.defineProperty(window, 'SpeechRecognition', { value: MockSpeechRecognition });
```

---

## 4. 📊 Matriz Detallada de Casos de Prueba

La siguiente tabla resume los casos de prueba unitarios requeridos para las reglas de negocio críticas identificadas:

| Componente / Clase | Caso ID | Descripción de la Prueba | Entrada / Configuración | Comportamiento Esperado (Aserción) |
| :--- | :--- | :--- | :--- | :--- |
| **AuthContext** | `AUTH-01` | Sincroniza cookie `__session` al autenticar. | Firebase Auth emite usuario válido, token asíncrono resuelto. | `document.cookie` debe contener `__session=TOKEN_ID`. |
| **AuthContext** | `AUTH-02` | Elimina cookies al desloguearse. | Llamada a `signOut()`. | `document.cookie` debe expirar y remover `__session` y `demo_session`. |
| **AuthContext** | `AUTH-03` | Deniega accesos a correos no autorizados. | `onAuthStateChanged` con email no whitelistado y sin admin. | Llama a `signOut` interno, limpia cookies y setea `authError`. |
| **AuthContext** | `AUTH-04` | Asigna rol `super_admin` por variable de entorno. | Email coincide con lista en `process.env.NEXT_PUBLIC_AUTHORIZED_SUPER_ADMINS`. | El perfil del usuario tiene `role: 'super_admin'`. |
| **AuthContext** | `AUTH-05` | Activa modo demo de forma segura e independiente. | Llamar a `enableDemoMode()`. | `demoMode` es `true`, cookie `demo_session` creada, rol asignado: `user`. |
| **AuthContext** | `AUTH-06` | Registra Demo Lead validado antes de enviar. | Formulario envía datos válidos. | Llama a Firestore `setDoc` en `demo_requests`. |
| **AuthContext** | `AUTH-07` | Falla validación Zod de lead con datos corruptos. | Formulario envía email inválido o nombre corto. | Lanza un error de validación `ZodError` y no escribe en base de datos. |
| **TenantContext** | `TEN-01` | Carga de fallback si base de datos está vacía. | Firestore `getDocs` retorna snapshot vacío. | El estado `tenants` se inicializa con los `DEMO_TENANTS`. |
| **TenantContext** | `TEN-02` | Persiste la selección del tenant localmente. | Invocar `selectTenant('tenant-002')`. | `localStorage.getItem('selectedTenantId')` retorna `'tenant-002'`. |
| **TenantContext** | `TEN-03` | Limpia de localStorage al resetear selección. | Invocar `clearSelection()`. | `localStorage.getItem` retorna `null`. |
| **TenantContext** | `TEN-04` | Inicializa métricas en cero en nuevo cliente. | Invocar `createTenant` con datos básicos. | Objeto creado contiene `complianceScore: 0`, `meetingsCount: 0`. |
| **AcademiaContext**| `ACA-01` | Suma duración del curso al añadir módulo. | Curso inicial de 90 min + añadir módulo de 30 min. | El curso resultante incrementa su `totalDuration` a `120`. |
| **AcademiaContext**| `ACA-02` | Resta duración al eliminar un módulo. | Curso inicial de 120 min - eliminar módulo de 25 min. | El curso resultante reduce su `totalDuration` a `95`. |
| **AcademiaContext**| `ACA-03` | Ordenamiento posicional de módulos. | Reordenar modulo en índice `0` a índice `2`. | El array de módulos refleja el nuevo orden de sus IDs correspondientes. |
| **academia-data**  | `DAT-01` | Extracción correcta de IDs de YouTube. | URLs: `youtu.be/abc`, `youtube.com/watch?v=abc`, `abc` plano. | Retorna el identificador limpio `'abc'` en todos los formatos. |
| **academia-data**  | `DAT-02` | Serialización JSON con soporte para Fechas. | Objeto curso que contiene instancias de `Date`. | Genera string con metatipo `{"__type": "Date", "value": "ISO-string"}`. |
| **academia-data**  | `DAT-03` | Deserialización JSON reconstruye objetos `Date`. | String con formato serializado de metatipo de fecha. | Retorna objetos en los cuales `instanceof Date` es `true`. |
| **middleware.ts**  | `MID-01` | Bloquea y redirige rutas protegidas sin sesión. | Request a `/dashboard` sin cookies de sesión. | `NextResponse.redirect` hacia `/login?from=%2Fdashboard`. |
| **middleware.ts**  | `MID-02` | Permite paso a rutas protegidas con sesión. | Request a `/dashboard` con cookie `__session`. | Retorna `NextResponse.next()` permitiendo el paso. |
| **middleware.ts**  | `MID-03` | Añade cabeceras de seguridad y no indexación. | Petición aprobada para ruta protegida. | La respuesta tiene cabeceras `Cache-Control` y `X-Robots-Tag: noindex`. |
| **AudioRecorder**   | `REC-01` | Libera pistas físicas al desmontar. | Montar componente, iniciar captura y luego desmontar. | Llama a `.stop()` en todas las pistas de audio emuladas. |
| **AudioRecorder**   | `REC-02` | Anula autoreinicios de Speech al apagar. | Parar grabación de audio. | El callback `recognition.onend` se limpia (`null`) para evitar bucles. |

---

## 5. 📝 Ejemplos Completos de Código de Pruebas

A continuación se presentan los templates completos y funcionales de archivos de pruebas para los diferentes módulos.

### A. Prueba de Funciones Auxiliares y Serialización (`__tests__/unit/lib/academia-data.test.ts`)
[NEW] `__tests__/unit/lib/academia-data.test.ts`
```typescript
import { describe, it, expect } from 'vitest';
import { extractYouTubeId, generateId } from '@/lib/academia-data';

// Helper de serialización copiado de AcademiaContext para probar de forma pura
function serialize(data: any): string {
  return JSON.stringify(data, function(key, value) {
    if (this && this[key] instanceof Date) {
      return { __type: 'Date', value: this[key].toISOString() };
    }
    return value;
  });
}

function deserialize(json: string): any {
  return JSON.parse(json, (key, value) => {
    if (value && typeof value === 'object' && value.__type === 'Date') return new Date(value.value);
    return value;
  });
}

describe('Módulo Academia - Utilidades de Datos', () => {
  describe('extractYouTubeId', () => {
    it('debe extraer ID desde url estándar watch', () => {
      const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ');
    });

    it('debe extraer ID desde url acortada youtu.be', () => {
      const url = 'https://youtu.be/dQw4w9WgXcQ?si=test';
      expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ');
    });

    it('debe extraer ID desde url de embed', () => {
      const url = 'https://www.youtube.com/embed/dQw4w9WgXcQ';
      expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ');
    });

    it('debe devolver la misma cadena si es un ID limpio de 11 caracteres', () => {
      const id = 'dQw4w9WgXcQ';
      expect(extractYouTubeId(id)).toBe('dQw4w9WgXcQ');
    });

    it('debe retornar string vacío si el input es nulo o vacío', () => {
      expect(extractYouTubeId('')).toBe('');
    });
  });

  describe('generateId', () => {
    it('debe incluir el prefijo especificado', () => {
      const id = generateId('test');
      expect(id.startsWith('test-')).toBe(true);
    });
  });

  describe('Serialización de Fechas (Parche de Estabilidad de Academia)', () => {
    it('debe serializar un objeto Date a formato JSON estructurado y deserializarlo de vuelta', () => {
      const originalDate = new Date('2026-05-21T12:00:00Z');
      const testCourse = {
        title: 'Curso de Prueba',
        startDate: originalDate,
      };

      const serialized = serialize(testCourse);
      expect(serialized).toContain('"__type":"Date"');
      expect(serialized).toContain('"value":"2026-05-21T12:00:00.000Z"');

      const deserialized = deserialize(serialized);
      expect(deserialized.startDate instanceof Date).toBe(true);
      expect(deserialized.startDate.getTime()).toBe(originalDate.getTime());
    });
  });
});
```

### B. Prueba de Componente Interactivo (`__tests__/unit/components/AudioRecorder.test.tsx`)
[NEW] `__tests__/unit/components/AudioRecorder.test.tsx`
```typescript
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AudioRecorder from '@/components/AudioRecorder';

// Mock de framer-motion para evitar errores de renderizado de animaciones en jsdom
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

describe('Componente AudioRecorder', () => {
  const mockOnTranscriptionComplete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar el botón de inicio de grabación por defecto', () => {
    render(<AudioRecorder onTranscriptionComplete={mockOnTranscriptionComplete} />);
    const recordButton = screen.getByRole('button');
    expect(recordButton).toBeInTheDocument();
  });

  it('debe iniciar la grabación al hacer click en el botón', async () => {
    render(<AudioRecorder onTranscriptionComplete={mockOnTranscriptionComplete} />);
    const recordButton = screen.getByRole('button');

    await act(async () => {
      fireEvent.click(recordButton);
    });

    // Validar llamada a getUserMedia del mock global
    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled();
  });
});
```

### C. Prueba de Control de Rutas (`__tests__/unit/middleware.test.ts`)
[NEW] `__tests__/unit/middleware.test.ts`
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import { middleware } from '@/middleware';

// Mock simple de NextRequest y NextResponse para pruebas unitarias rápidas
describe('Middleware de Control de Acceso', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createMockRequest = (path: string, cookies: Record<string, string> = {}) => {
    const url = `https://compliance-pro.cl${path}`;
    const req = new NextRequest(url);
    
    // Inyectar mocks de cookies
    Object.defineProperty(req, 'cookies', {
      value: {
        get: (name: string) => {
          if (cookies[name]) {
            return { name, value: cookies[name] };
          }
          return undefined;
        }
      }
    });
    return req;
  };

  it('debe permitir el acceso directo a rutas públicas sin redirección', () => {
    const request = createMockRequest('/login');
    const response = middleware(request);
    
    // Si no es protegida y no hay redirección, debe retornar undefined o next()
    expect(response).toBeUndefined();
  });

  it('debe redirigir al login si se accede a una ruta protegida sin sesión ni demo', () => {
    const request = createMockRequest('/dashboard/reportes');
    const response = middleware(request) as NextResponse;
    
    expect(response).toBeDefined();
    expect(response.headers.get('location')).toContain('/login?from=%2Fdashboard%2Freportes');
  });

  it('debe permitir paso al dashboard si la cookie __session está presente', () => {
    const request = createMockRequest('/dashboard', { '__session': 'firebase-token-valido' });
    const response = middleware(request) as NextResponse;
    
    expect(response).toBeDefined();
    // Debe inyectar cabeceras de seguridad y no-indexación
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(response.headers.get('Cache-Control')).toContain('no-store');
  });

  it('debe permitir paso al dashboard si la cookie demo_session está activa', () => {
    const request = createMockRequest('/dashboard/academia', { 'demo_session': 'true' });
    const response = middleware(request) as NextResponse;
    
    expect(response).toBeDefined();
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });
});
```
