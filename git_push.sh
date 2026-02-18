#!/bin/bash

echo "=== Compliance Pro - Git Push ==="
echo ""

# Configurar Git
git config user.name "kvil2025"
git config user.email "cristian.avila@geologgia.cl"

# Configurar rama main
git branch -M main

# Configurar remote
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/kvil2025/compliance.git

# Agregar archivos
echo "=== Agregando archivos ==="
git add -A
echo ""

# Crear commit
echo "=== Creando commit ==="
git commit -m "feat: branding Elgueta, landing page premium, logout button

- Integración completa branding Elgueta Compliance & Legal (logo SVG, variantes)
- Landing page premium con hero animado, ticker normativo, stats, features
- Login page rediseñada con split-screen layout
- Botón cerrar sesión en sidebar, top bar y página empresas
- Colores de marca en tailwind.config.ts (navy, orange)
- Fix de CSS arbitrary values → inline styles y config colors"

echo ""

# Push
echo "=== Pushing a GitHub ==="
git push -u origin main --force

echo ""
echo "=== Listo! ==="
git log --oneline -1
