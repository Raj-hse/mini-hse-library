#!/bin/bash
# Mini HSE Library – monthly health check.
# Builds the app from source/ exactly as it is live, then replays real use on a
# pretend phone (Playwright + Chromium) with fake test accounts. Prints a report.
set -u
REPO=$(cd "$(dirname "$0")/.." && pwd); WORK=$(mktemp -d); OUT=$WORK/out; mkdir -p $OUT
V=$(python3 -c "import json;print(json.load(open('$REPO/version.json'))['v'])")
echo "== Mini HSE Library health check · live version $V · $(date -u +%F)"
cp -r "$REPO/source" "$WORK/src"; cd "$WORK/src"
npm i --silent --no-audit --no-fund jszip@3.10.1 pdfjs-dist@3.11.174 >/dev/null 2>&1 || echo "WARN npm install failed"
python3 build.py "$V" TEST >/dev/null && python3 build.py "$V" DEMO >/dev/null && python3 build.py "$V" LIVE >/dev/null || { echo "FAIL build"; exit 1; }
export APP="file://$WORK/src/dist/MiniHSE_Library_v${V}_TEST.html" DEMO="file://$WORK/src/dist/MiniHSE_Library_v${V}_DEMO.html" FIX="$REPO/tests/fixtures"
FAIL=0
chk(){ if [ "$2" = ok ]; then echo "PASS $1"; else echo "FAIL $1 – $2"; FAIL=$((FAIL+1)); fi; }
# 1. live files consistent
grep -q "APP_VERSION='$V', APP_STAGE='LIVE'" "$REPO/index.html" && chk "index.html is LIVE v$V" ok || chk "index.html is LIVE v$V" "version/stage mismatch"
grep -q "mini-hse-v$V'" "$REPO/sw.js" && chk "sw.js cache name matches v$V" ok || chk "sw.js cache name" "does not match version.json"
cmp -s <(sed 's/[[:space:]]//g' "$REPO/index.html") <(sed 's/[[:space:]]//g' "dist/MiniHSE_Library_v${V}_LIVE.html") && chk "index.html matches source/" ok || chk "index.html matches source/" "live file differs from a fresh build of source/"
# 2. code check
node -e "const fs=require('fs');const h=fs.readFileSync('$REPO/index.html','utf8');let b=0;h.replace(/<script(?![^>]*src)(?![^>]*type=\"(?:text\/plain|application))[^>]*>([\s\S]*?)<\/script>/g,(m,c)=>{try{new Function(c)}catch(e){b++;console.error(e.message)}});process.exit(b?1:0)" && chk "code check (no syntax errors)" ok || chk "code check" "syntax error in index.html"
# 3. behaviour tests
cd "$OUT"
for t in h_library h_view h_merge h_nav h_law h_officer_home h_team_features h_security; do
  timeout 420 python3 "$REPO/tests/$t.py" > "$OUT/$t.log" 2>&1; rc=$?; last=$(tail -1 "$OUT/$t.log")
  if [ $rc -eq 0 ] && [ "$last" = "ERR []" ]; then chk "$t" ok; else chk "$t" "exit $rc: $(tail -2 "$OUT/$t.log" | tr '\n' ' ' | cut -c1-160)"; fi
done
grep -q "owner pwned: False | officer pwned: False" "$OUT/h_security.log" && chk "hacker test: team data cannot inject code" ok || chk "hacker test" "injection possible – see h_security.log"
echo "== $FAIL problem(s) found. Logs: $OUT"
exit $FAIL
