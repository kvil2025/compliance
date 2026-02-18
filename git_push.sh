#!/bin/bash
# Script para subir cambios a GitHub
echo "=== GIT STATUS ===" 
git status
echo ""
echo "=== ADDING ALL FILES ==="
git add -A
echo ""
echo "=== FILES STAGED ==="
git diff --cached --name-only
echo ""
echo "=== COMMITTING ==="
git commit -m "feat: Academia YouTube, Reportes PDF real, mejoras Dashboard" || echo "Nothing to commit or already committed"
echo ""
echo "=== PUSHING ==="
git push origin main 2>&1
echo ""
echo "=== DONE ==="
echo "Latest commit:"
git log --oneline -1
