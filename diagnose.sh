#!/bin/bash
LOG="/Users/cavila/.gemini/antigravity/scratch/compliance-pro/diagnosis.log"

echo "=== DIAGNOSIS START $(date) ===" > "$LOG"

echo "" >> "$LOG"
echo "=== Node Version ===" >> "$LOG"
node -v >> "$LOG" 2>&1

echo "" >> "$LOG"
echo "=== Next.js Version ===" >> "$LOG"
npx next --version >> "$LOG" 2>&1

echo "" >> "$LOG"
echo "=== Kill existing processes ===" >> "$LOG"
pkill -f "next dev" 2>/dev/null
lsof -ti :3000 | xargs kill -9 2>/dev/null
sleep 2
echo "Done killing processes" >> "$LOG"

echo "" >> "$LOG"
echo "=== Clean .next cache ===" >> "$LOG"
rm -rf /Users/cavila/.gemini/antigravity/scratch/compliance-pro/.next
echo "Done cleaning" >> "$LOG"

echo "" >> "$LOG"
echo "=== TypeScript Check ===" >> "$LOG"
cd /Users/cavila/.gemini/antigravity/scratch/compliance-pro
npx tsc --noEmit 2>&1 | head -50 >> "$LOG"

echo "" >> "$LOG"
echo "=== Start Next Dev ===" >> "$LOG"
cd /Users/cavila/.gemini/antigravity/scratch/compliance-pro
npx next dev -p 3000 >> "$LOG" 2>&1 &
SERVER_PID=$!
echo "Server PID: $SERVER_PID" >> "$LOG"

echo "" >> "$LOG"
echo "=== Waiting 20s for server... ===" >> "$LOG"
sleep 20

echo "" >> "$LOG"
echo "=== Curl Test ===" >> "$LOG"
RESULT=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000)
echo "HTTP Status: $RESULT" >> "$LOG"

echo "" >> "$LOG"
echo "=== Port 3000 Check ===" >> "$LOG"
lsof -i :3000 >> "$LOG" 2>&1

echo "" >> "$LOG"
echo "=== DIAGNOSIS END ===" >> "$LOG"
