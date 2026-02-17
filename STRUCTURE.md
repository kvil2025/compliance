# 📁 Estructura del Proyecto - Compliance Pro

```
compliance-pro/
│
├── 📄 README.md                    # Descripción del proyecto
├── 📄 ARCHITECTURE.md              # Arquitectura completa del sistema
├── 📄 SETUP.md                     # Guía de configuración paso a paso
├── 📄 PROJECT_STATUS.md            # Estado actual y próximos pasos
├── 📄 STRUCTURE.md                 # Este archivo
│
├── ⚙️ Configuración
│   ├── package.json                # Dependencias y scripts
│   ├── tsconfig.json               # Configuración TypeScript
│   ├── tailwind.config.ts          # Sistema de diseño Stitch
│   ├── next.config.js              # Configuración Next.js
│   ├── postcss.config.js           # PostCSS
│   ├── .gitignore                  # Archivos ignorados
│   └── .env.example                # Template de variables de entorno
│
├── 🎨 app/ (Next.js App Router)
│   ├── layout.tsx                  # Layout principal
│   ├── page.tsx                    # Landing page premium
│   ├── globals.css                 # Sistema de diseño completo
│   │
│   ├── 🔐 auth/
│   │   └── login/
│   │       └── page.tsx            # Página de login (Google OAuth)
│   │
│   └── 📊 dashboard/
│       ├── layout.tsx              # Layout del dashboard
│       ├── page.tsx                # Dashboard principal
│       │
│       ├── 📋 onboarding/          # [POR IMPLEMENTAR]
│       │   └── page.tsx
│       │
│       ├── 📝 bitacora/            # [POR IMPLEMENTAR]
│       │   └── page.tsx
│       │
│       ├── 🎓 academia/            # [POR IMPLEMENTAR]
│       │   └── page.tsx
│       │
│       ├── 📊 reportes/            # [POR IMPLEMENTAR]
│       │   └── page.tsx
│       │
│       └── ⚙️ settings/            # [POR IMPLEMENTAR]
│           └── page.tsx
│
├── 🧩 components/ (Por crear)
│   ├── onboarding/
│   │   ├── ChecklistForm.tsx
│   │   ├── ChecklistItem.tsx
│   │   ├── EvidenceUpload.tsx
│   │   └── ComplianceScore.tsx
│   │
│   ├── bitacora/
│   │   ├── MeetingForm.tsx
│   │   ├── MeetingList.tsx
│   │   ├── MeetingDetail.tsx
│   │   └── TaskTracker.tsx
│   │
│   ├── academia/
│   │   ├── CourseCard.tsx
│   │   ├── VideoPlayer.tsx
│   │   ├── Quiz.tsx
│   │   └── Certificate.tsx
│   │
│   ├── reportes/
│   │   ├── ReportGenerator.tsx
│   │   ├── ReportTemplate.tsx
│   │   ├── ReportList.tsx
│   │   └── ReportPreview.tsx
│   │
│   └── shared/
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Input.tsx
│       ├── Modal.tsx
│       └── Loader.tsx
│
├── 🔧 lib/
│   ├── firebase.ts                 # Configuración Firebase
│   ├── googleDrive.ts              # [POR CREAR] Google Drive API
│   ├── vimeo.ts                    # [POR CREAR] Vimeo API
│   └── pdf.ts                      # [POR CREAR] Generación de PDFs
│
├── 🎯 contexts/
│   ├── AuthContext.tsx             # Context de autenticación
│   ├── TenantContext.tsx           # [POR CREAR] Context de tenant
│   └── NotificationContext.tsx     # [POR CREAR] Context de notificaciones
│
├── 📝 types/
│   └── index.ts                    # Tipos TypeScript completos
│
├── 🔌 hooks/ (Por crear)
│   ├── useAuth.ts
│   ├── useTenant.ts
│   ├── useFirestore.ts
│   └── useStorage.ts
│
├── 🛠️ utils/ (Por crear)
│   ├── formatters.ts               # Formateo de datos
│   ├── validators.ts               # Validaciones
│   ├── constants.ts                # Constantes
│   └── helpers.ts                  # Funciones auxiliares
│
└── ☁️ functions/ (Firebase Functions - Por crear)
    ├── src/
    │   ├── index.ts
    │   ├── reportGenerator.ts      # Generación automática de reportes
    │   ├── certificateGenerator.ts # Generación de certificados
    │   └── notifications.ts        # Sistema de notificaciones
    │
    └── package.json
```

## 📊 Estadísticas del Proyecto

### ✅ Archivos Creados (Fase 1)

- **Configuración**: 7 archivos
- **Código TypeScript/TSX**: 7 archivos
- **Estilos CSS**: 1 archivo
- **Documentación**: 4 archivos
- **Total**: 19 archivos

### 🚧 Por Crear (Fase 2+)

- **Páginas**: ~10 archivos
- **Componentes**: ~25 archivos
- **Utilidades**: ~10 archivos
- **Cloud Functions**: ~5 archivos
- **Total estimado**: ~50 archivos adicionales

## 🎨 Sistema de Diseño

### Colores Principales

```css
Primary (Azul):     #0ea5e9
Secondary (Púrpura): #a855f7
Success (Verde):     #22c55e
Warning (Naranja):   #f59e0b
Danger (Rojo):       #ef4444
```

### Componentes de UI Disponibles

- ✅ `.glass-card` - Cards con glassmorphism
- ✅ `.btn-primary` - Botón principal con gradiente
- ✅ `.btn-secondary` - Botón secundario
- ✅ `.input-field` - Campo de entrada
- ✅ `.badge-*` - Badges de estado
- ✅ `.progress-bar` - Barra de progreso
- ✅ `.custom-scrollbar` - Scrollbar personalizado

### Animaciones Disponibles

- ✅ `animate-fade-in` - Fade in
- ✅ `animate-slide-up` - Slide up
- ✅ `animate-slide-down` - Slide down
- ✅ `animate-scale-in` - Scale in
- ✅ `animate-gradient` - Gradiente animado

## 🔐 Seguridad

### Niveles de Acceso

1. **super_admin** (Socios)
   - Acceso total al sistema
   - Gestión de todos los tenants
   - Configuración global

2. **admin_client** (Ej: Romina Ulloa)
   - Gestión de su tenant
   - Acceso a todos los módulos
   - No puede modificar otros tenants

3. **user** (Trabajadores)
   - Acceso solo a Academia
   - Ver certificados propios
   - No puede modificar datos

## 📦 Dependencias Principales

### Frontend

- `next@^14.1.0` - Framework React
- `react@^18.2.0` - Librería UI
- `typescript@^5.3.3` - Tipado estático
- `tailwindcss@^3.4.1` - Estilos
- `framer-motion@^11.0.3` - Animaciones

### Backend/BaaS

- `firebase@^10.7.2` - Cliente Firebase
- `firebase-admin@^12.0.0` - Admin SDK

### Integraciones

- `googleapis@^131.0.0` - Google APIs
- `jspdf@^2.5.1` - Generación de PDFs
- `recharts@^2.12.0` - Gráficos

### Formularios

- `react-hook-form@^7.50.0` - Gestión de forms
- `zod@^3.22.4` - Validación de schemas

## 🚀 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo

# Producción
npm run build        # Build de producción
npm start            # Inicia servidor de producción

# Utilidades
npm run lint         # Linter ESLint
```

## 📱 Responsive Breakpoints

```css
sm:  640px   /* Smartphone landscape */
md:  768px   /* Tablet portrait */
lg:  1024px  /* Tablet landscape / Desktop */
xl:  1280px  /* Desktop grande */
2xl: 1536px  /* Desktop extra grande */
```

## 🌐 URLs del Proyecto

### Desarrollo

- Local: `http://localhost:3000`
- Firebase Emulator: `http://localhost:4000`

### Producción (Por configurar)

- Web: `https://compliance.avilaelgueta.cl`
- Firebase: `https://compliance-pro-....web.app`

## 📞 Recursos y Links

### Documentación

- [Next.js Docs](https://nextjs.org/docs)
- [Firebase Docs](https://firebase.google.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Framer Motion](https://www.framer.com/motion/)

### APIs

- [Google Drive API](https://developers.google.com/drive)
- [Google Docs API](https://developers.google.com/docs)
- [Vimeo API](https://developer.vimeo.com/)

### Consolas

- [Firebase Console](https://console.firebase.google.com/)
- [Google Cloud Console](https://console.cloud.google.com/)

---

*Este archivo se actualizará conforme avance el proyecto*
