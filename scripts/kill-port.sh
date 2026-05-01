#!/bin/bash
# ═══════════════════════════════════════════════════════
# 🧹 BUG-03: Kill zombie processes on port 3000
# Usage: ./scripts/kill-port.sh [port]
# Default: 3000
# ═══════════════════════════════════════════════════════

PORT=${1:-3000}

echo "🔍 Buscando procesos en puerto $PORT..."

PIDS=$(lsof -ti :$PORT 2>/dev/null)

if [ -z "$PIDS" ]; then
    echo "✅ Puerto $PORT libre — no hay procesos zombie"
    exit 0
fi

echo "⚠️  Procesos encontrados en puerto $PORT:"
lsof -i :$PORT 2>/dev/null | head -10
echo ""

echo "🔪 Matando procesos: $PIDS"
echo "$PIDS" | xargs kill -9 2>/dev/null

sleep 1

# Verify
REMAINING=$(lsof -ti :$PORT 2>/dev/null)
if [ -z "$REMAINING" ]; then
    echo "✅ Puerto $PORT liberado exitosamente"
else
    echo "❌ No se pudieron matar todos los procesos. Intenta con sudo."
    exit 1
fi
