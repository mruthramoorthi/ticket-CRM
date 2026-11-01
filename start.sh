#!/usr/bin/env bash
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"

echo "========================================================"
echo "🚀 Starting OmniDesk CRM Ticketing System..."
echo "Directory: $DIR"
echo "========================================================"

# 1. Start Django Backend on port 8001
echo "Starting Django REST backend on port 8001..."
cd "$DIR/backend"
if [ ! -d ".venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv .venv
    .venv/bin/pip install -r requirements.txt
fi

.venv/bin/python manage.py migrate
.venv/bin/python manage.py runserver 127.0.0.1:8001 &
BACKEND_PID=$!
echo "Backend started (PID: $BACKEND_PID)"

# 2. Start Vite Frontend
echo "Starting React Frontend on port 5175..."
cd "$DIR/frontend"
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

npm run dev -- --host 127.0.0.1 --port 5175 &
FRONTEND_PID=$!
echo "Frontend started (PID: $FRONTEND_PID)"

echo "========================================================"
echo "✨ System is live!"
echo "👉 Customer & Admin Portal: http://localhost:5175"
echo "👉 Django DB Admin:         http://localhost:5175/admin/ (admin / admin123)"
echo "Press Ctrl+C to stop both servers."
echo "========================================================"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
