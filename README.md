# Compliance Pro 🛡️

Sistema integral de gestión de cumplimiento normativo empresarial desarrollado con Next.js, TypeScript y Firebase.

![Compliance Pro](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Firebase](https://img.shields.io/badge/Firebase-10.7-orange)
![License](https://img.shields.io/badge/license-MIT-green)

## 🌟 Características

### Módulos Principales

- **📊 Dashboard**: Vista general con métricas y estadísticas en tiempo real
- **📝 Evaluaciones**: Sistema completo de evaluación de cumplimiento
- **📚 Academia**: Gestión de capacitaciones con certificados PDF
- **📋 Bitácora**: Registro de reuniones y acuerdos
- **📄 Documentos**: Gestión documental integrada
- **👥 Onboarding**: Proceso de incorporación guiado

### Funcionalidades Destacadas

✅ **Generación de Certificados PDF** con html2canvas y jsPDF  
✅ **Autenticación con Google** via Firebase Auth  
✅ **Multi-tenant** con aislamiento de datos por empresa  
✅ **Exportación a PDF** de evaluaciones y reportes  
✅ **Diseño responsive** con Tailwind CSS  
✅ **Animaciones fluidas** con Framer Motion  
✅ **Base de datos en tiempo real** con Firestore  

## 🚀 Instalación

### Prerrequisitos

- Node.js 18+
- npm o yarn
- Cuenta de Firebase

### Pasos

1. **Clonar el repositorio**

```bash
git clone https://github.com/tu-usuario/compliance-pro.git
cd compliance-pro
```

1. **Instalar dependencias**

```bash
npm install
```

1. **Configurar variables de entorno**

Copia el archivo `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus credenciales de Firebase:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=tu-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu-proyecto-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu-proyecto.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=tu-app-id
```

1. **Ejecutar en desarrollo**

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📦 Deployment

### Vercel (Recomendado)

1. Haz push de tu código a GitHub
2. Importa el proyecto en [Vercel](https://vercel.com)
3. Configura las variables de entorno en el dashboard de Vercel
4. Deploy automático ✨

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/tu-usuario/compliance-pro)

### Netlify

1. Conecta tu repositorio en [Netlify](https://netlify.com)
2. Configura las variables de entorno
3. Build command: `npm run build`
4. Publish directory: `.next`

## 🔧 Tecnologías

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS
- **Base de Datos**: Firebase Firestore
- **Autenticación**: Firebase Auth
- **Almacenamiento**: Firebase Storage
- **Animaciones**: Framer Motion
- **Iconos**: Lucide React
- **PDFs**: jsPDF + html2canvas
- **Gráficos**: Recharts

## 📁 Estructura del Proyecto

```
compliance-pro/
├── app/                    # App Router de Next.js
│   ├── dashboard/         # Páginas del dashboard
│   │   ├── academia/      # Módulo de capacitaciones
│   │   ├── bitacora/      # Módulo de reuniones
│   │   ├── evaluaciones/  # Módulo de evaluaciones
│   │   └── ...
│   └── page.tsx           # Landing page
├── components/            # Componentes reutilizables
│   ├── certificates/      # Componentes de certificados
│   ├── DashboardLayout.tsx
│   └── ...
├── lib/                   # Utilidades y configuración
│   ├── firebase.ts        # Configuración de Firebase
│   ├── certificates/      # Generación de certificados
│   └── ...
├── types/                 # Definiciones de TypeScript
└── public/               # Archivos estáticos
```

## 🔐 Seguridad

- ✅ Variables de entorno protegidas
- ✅ Reglas de seguridad de Firestore configuradas
- ✅ Autenticación requerida para todas las rutas del dashboard
- ✅ Multi-tenant con aislamiento de datos
- ✅ Sin credenciales hardcodeadas en el código

## 📝 Scripts Disponibles

```bash
npm run dev          # Desarrollo
npm run build        # Build de producción
npm run start        # Servidor de producción
npm run lint         # Linter
```

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👨‍💻 Autor

**Cristian Ávila**  

- Email: <cristian.avila@geologgia.cl>
- Empresa: Ávila Elgueta

## 🙏 Agradecimientos

- Firebase por la infraestructura backend
- Vercel por el hosting
- La comunidad de Next.js

---

Hecho con ❤️ para mejorar el cumplimiento normativo empresarial
