#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_FILE="$ROOT_DIR/.next-dev.pid"
LOG_FILE="$ROOT_DIR/.next-dev.log"
PORT="${PORT:-3001}"
# Avoid bash's built-in HOSTNAME variable here: it is usually set to the machine
# name, which overrides the intended Next.js default bind address.
BIND_HOST="${NEXT_HOST:-${HOST:-0.0.0.0}}"

cd "$ROOT_DIR"

if [[ -f "$PID_FILE" ]]; then
  PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [[ -n "$PID" ]] && kill -0 "$PID" 2>/dev/null; then
    echo "Service already running. PID=$PID PORT=$PORT"
    exit 0
  fi
  rm -f "$PID_FILE"
fi

mkdir -p .next
nohup npm run dev -- --hostname "$BIND_HOST" --port "$PORT" >"$LOG_FILE" 2>&1 &
PID=$!
echo "$PID" > "$PID_FILE"

sleep 2
if kill -0 "$PID" 2>/dev/null; then
  echo "Started latex-formula-converter"
  echo "PID: $PID"
  echo "URL: http://127.0.0.1:$PORT"
  echo "LAN: http://$(hostname -I | awk '{print $1}'):$PORT"
  echo "Log: $LOG_FILE"
else
  echo "Failed to start service. See log: $LOG_FILE"
  rm -f "$PID_FILE"
  exit 1
fi
