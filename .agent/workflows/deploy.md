---
description: Commit y deploy rápido del proyecto Compliance Pro a Vercel vía GitHub
---

# Deploy rápido a producción

## Prerequisitos
- El proyecto está en `/Users/cavila/.gemini/antigravity/scratch/compliance-pro`
- Remote: `https://github.com/kvil2025/compliance.git`
- Branch: `main`
- Git email debe ser `cavilacisternas@icloud.com` (el que acepta Vercel)
- Vercel hace deploy automático al pushear a `main`

## Pasos

// turbo-all

1. Verificar que el email de git sea el correcto (debe coincidir con GitHub para que Vercel acepte el deploy):
```bash
git -C /Users/cavila/.gemini/antigravity/scratch/compliance-pro config user.email
```
Si no es `cavilacisternas@icloud.com`, corregirlo:
```bash
git -C /Users/cavila/.gemini/antigravity/scratch/compliance-pro config user.email "cavilacisternas@icloud.com"
```

2. Hacer commit y push en un solo comando. Reemplazar MENSAJE_COMMIT con una descripción breve del cambio:
```bash
cd /Users/cavila/.gemini/antigravity/scratch/compliance-pro && git add -A && git commit -m "MENSAJE_COMMIT" && git push origin main
```

3. Verificar el deploy en Vercel abriendo en el navegador:
```
https://vercel.com/kavilas-projects-2076a59f/compliance-pro/deployments
```

4. Una vez que el deploy esté "Ready", verificar el sitio en producción:
```
https://compliance-pro-indol.vercel.app
```

## Notas importantes
- **NUNCA** usar el email `cristian.avila@geologgia.cl` para commits — Vercel lo rechaza porque no está asociado a la cuenta de GitHub `kvil2025`
- Si los comandos git no funcionan desde el agente, dar los comandos al usuario para que los ejecute directamente en su Terminal
- El deploy en Vercel tarda aproximadamente 1-2 minutos después del push
