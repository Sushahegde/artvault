#!/usr/bin/env bash
# Starts ArtVault for local development: database, backend and frontend.
# Logs go to logs/backend.log and logs/frontend.log. Press Ctrl+C to stop everything.
set -e
cd "$(dirname "$0")"
mkdir -p logs

echo "1/3 Starting PostgreSQL (Docker)..."
docker compose up -d

if [ ! -d web/node_modules ]; then
  echo "    Installing frontend packages (first run only, takes a minute)..."
  (cd web && npm install) > logs/npm-install.log 2>&1 || { echo "npm install failed, see logs/npm-install.log"; exit 1; }
fi

echo "2/3 Starting backend on http://localhost:8080 ..."
./mvnw spring-boot:run > logs/backend.log 2>&1 &
BACKEND=$!

echo "3/3 Starting frontend on http://localhost:3000 ..."
(cd web && npm run dev) > logs/frontend.log 2>&1 &
FRONTEND=$!

trap 'echo; echo "Stopping..."; kill $BACKEND $FRONTEND 2>/dev/null; wait 2>/dev/null; echo "Stopped (the database keeps running; docker compose stop to stop it)."' EXIT INT TERM

echo
echo "Running. Backend log: logs/backend.log   Frontend log: logs/frontend.log"
echo "Press Ctrl+C to stop."
wait
