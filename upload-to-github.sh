#!/bin/bash

echo "=== Iniciando proceso de subida a GitHub ==="
echo ""

# Verificar si .git existe
if [ ! -d ".git" ]; then
    echo "Inicializando repositorio Git..."
    git init
else
    echo "Repositorio Git ya existe"
fi

echo ""
echo "=== Configurando Git ==="
git config user.name "kvil2025"
git config user.email "cristian.avila@geologgia.cl"

echo ""
echo "=== Agregando archivos ==="
git add .

echo ""
echo "=== Creando commit ==="
git commit -m "Initial commit: Compliance Pro - Sistema de gestión de cumplimiento normativo"

echo ""
echo "=== Configurando rama main ==="
git branch -M main

echo ""
echo "=== Configurando remote ==="
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/kvil2025/compliance.git

echo ""
echo "=== Verificando remote ==="
git remote -v

echo ""
echo "=== Intentando push ==="
git push -u origin main --verbose

echo ""
echo "=== Proceso completado ==="
