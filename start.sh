#!/bin/bash

echo "🚀 Compliance Pro - Script de Instalación y Ejecución"
echo "======================================================"
echo ""

# Navegar al directorio del proyecto
cd /Users/cavila/.gemini/antigravity/scratch/compliance-pro

echo "📁 Directorio actual: $(pwd)"
echo ""

# Verificar si node_modules existe
if [ -d "node_modules" ]; then
    echo "✅ node_modules ya existe"
else
    echo "📦 Instalando dependencias..."
    echo "   (Esto puede tomar 2-3 minutos)"
    npm install
    
    if [ $? -eq 0 ]; then
        echo "✅ Dependencias instaladas correctamente"
    else
        echo "❌ Error al instalar dependencias"
        exit 1
    fi
fi

echo ""
echo "🔧 Verificando archivos necesarios..."

# Verificar .env.local
if [ -f ".env.local" ]; then
    echo "✅ .env.local existe"
else
    echo "⚠️  Creando .env.local con valores dummy..."
    cp .env.example .env.local
    echo "✅ .env.local creado"
fi

echo ""
echo "🚀 Iniciando servidor de desarrollo..."
echo "   Abrirá en: http://localhost:3000"
echo ""
echo "   Presiona Ctrl+C para detener el servidor"
echo ""

# Ejecutar el servidor
npm run dev
