# 🚀 INICIO RÁPIDO - Compliance Pro

## Cristian, sigue estos pasos en tu terminal

### Paso 1: Abrir Terminal y Navegar al Proyecto

```bash
cd /Users/cavila/.gemini/antigravity/scratch/compliance-pro
```

### Paso 2: Ejecutar el Script de Inicio

```bash
./start.sh
```

**O si prefieres hacerlo manualmente:**

```bash
# Instalar dependencias (solo la primera vez)
npm install

# Ejecutar servidor
npm run dev
```

### Paso 3: Abrir en el Navegador

Una vez que veas el mensaje:

```
▲ Next.js 14.1.0
- Local:        http://localhost:3000
```

Abre tu navegador en: **<http://localhost:3000>**

---

## ⚠️ Si hay problemas

### Error: "Cannot find module"

```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Error: "Port 3000 already in use"

```bash
# Matar proceso en puerto 3000
lsof -ti:3000 | xargs kill -9

# Luego ejecutar de nuevo
npm run dev
```

### Error: "Command not found: npm"

Necesitas instalar Node.js:

```bash
brew install node
```

---

## 📁 Ubicación del Proyecto

```
/Users/cavila/.gemini/antigravity/scratch/compliance-pro
```

---

## 🎯 Lo que Verás

Cuando abras <http://localhost:3000> verás:

1. **Landing Page Premium** con:
   - Logo "Compliance Pro - Ávila Elgueta"
   - Gradientes animados
   - 4 módulos principales (Onboarding, Bitácora, Academia, Reportes)
   - Diseño glassmorphism

2. **Página de Login** en `/auth/login`:
   - Botón de Google OAuth
   - Diseño ejecutivo

---

## ✅ Checklist

- [ ] Terminal abierta
- [ ] Navegado a la carpeta del proyecto
- [ ] Ejecutado `npm install`
- [ ] Ejecutado `npm run dev`
- [ ] Servidor corriendo en puerto 3000
- [ ] Navegador abierto en <http://localhost:3000>

---

**¿Necesitas ayuda?** Comparte el error que ves en la terminal.
