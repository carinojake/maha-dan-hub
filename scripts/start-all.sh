#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-dev}"
HUB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CL_SCRIPT="${CHARACTER_LIBRARY_SCRIPT:-/Users/jake/antigravity/mdp_character_library/catalog_server.py}"
PYTHON_BIN="${PYTHON_BIN:-python3}"
CL_PID=""

cleanup() {
  if [ -n "$CL_PID" ] && kill -0 "$CL_PID" 2>/dev/null; then
    echo "[start-all] Stopping Character Library (PID $CL_PID)..."
    kill "$CL_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

if lsof -i :3101 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "[start-all] Character Library already listening on :3101 — reusing existing process."
else
  if [ -f "$CL_SCRIPT" ]; then
    echo "[start-all] Starting Character Library on :3101..."
    "$PYTHON_BIN" "$CL_SCRIPT" &
    CL_PID=$!
  else
    echo "[start-all] Warning: $CL_SCRIPT not found. Hub will start without Character Library."
  fi
fi

cd "$HUB_DIR"
if [ "$MODE" = "start" ]; then
  echo "[start-all] Starting maha-dan-hub (production) on :3001..."
  exec npx next start -p 3001
else
  echo "[start-all] Starting maha-dan-hub (dev) on :3001..."
  exec npx next dev -p 3001
fi
