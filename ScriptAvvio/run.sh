#!/bin/bash

# ==============================================================================
# UrbanTrack - Orchestratore Sequenziale Sincronizzato
# ==============================================================================

set -e

# Risolve in modo ASSOLUTO la cartella principale UrbanTrack
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."
BASE_DIR="$(pwd)"

TARGET_COMMAND=$1

# ==============================================================================
# MODALITÀ STOP (Pulisce tutti i processi)
# ==============================================================================
if [ "$TARGET_COMMAND" == "stop" ]; then
  echo "[INFO] [TEARDOWN] Inizio spegnimento dell'ambiente..."
  if [ -d "$BASE_DIR/docker" ]; then
    cd "$BASE_DIR/docker" && docker compose down || true
  fi
  echo "[INFO] Interruzione processi Backend, Frontend e Simulatore..."
  pkill -f "UrbanTrack-Server" || true
  pkill -f "UrbanTrackSim" || true
  pkill -f "simulatore_app" || true
  killall -9 java 2>/dev/null || true
  killall -9 node 2>/dev/null || true
  echo "[SUCCESS] Tutto spento correttamente!"
  exit 0
fi

if [ "$TARGET_COMMAND" != "start" ]; then
  echo "[ERROR] Sintassi corretta: bash run.sh start|stop"
  exit 1
fi

# ==============================================================================
# 1. AVVIO DATABASE
# ==============================================================================
echo "[1/5] [DOCKER] Avvio del database PostgreSQL..."
cd "$BASE_DIR/docker"
docker compose up -d
sleep 3

# ==============================================================================
# 2. AVVIO BACKEND (Singola Invocazione e Attesa dello Startup)
# ==============================================================================
echo "[2/5] [BACKEND] Avvio compilazione ed esecuzione di Spring Boot..."
cd "$BASE_DIR/Starting Process/Cristiano/UrbanTrack-Server"

# Caricamento variabili d'ambiente da .env 
if [ -f ".env" ]; then
  set -a
  source .env
  set +a
fi

# Compilazione
mvn package -DskipTests

# Avvio del server reindirizzando stdout/stderr su una Named Pipe (FIFO)
PIPE_FILE="/tmp/urbantrack_backend.pipe"
rm -f "$PIPE_FILE"
mkfifo "$PIPE_FILE"

# Lancio di Java UNA SOLA VOLTA in background
java -jar target/*.jar > "$PIPE_FILE" 2>&1 &
SPRING_PID=$!

# Lettura live della Pipe per attendere il completamento dell'avvio
exec {stdout_copy}>&1
while IFS= read -r line; do
  echo "$line" >&${stdout_copy}
  if [[ "$line" == *"Started UrbanTrackServerApplication"* ]]; then
    echo "------------------------------------------------------------------------" >&${stdout_copy}
    echo "[SUCCESS] Backend avviato correttamente ed in ascolto!" >&${stdout_copy}
    break
  fi
done < "$PIPE_FILE"

# Continua a svuotare la pipe in background per evitare il blocco del processo Java
cat "$PIPE_FILE" > /dev/null &

# ==============================================================================
# 3. BUILD DEL SIMULATORE C++ (Evita binari stantii)
# ==============================================================================
echo "[3/5] [C++] Compilazione del simulatore..."
cd "$BASE_DIR/Starting Process/Nicol"
if [ ! -d "build" ]; then
  cmake -S . -B build
fi
cmake --build build

# ==============================================================================
# 4. AVVIO FRONTEND + APERTURA BROWSER
# ==============================================================================
echo "[4/5] [FRONTEND] Avvio di Vite..."
cd "$BASE_DIR/Real Time Test/Cristiano/urban-track-web"
npm run dev &

sleep 2
echo "[INFO] Apertura della mappa sul browser..."
xdg-open "http://localhost:5173" 2>/dev/null || true

# ==============================================================================
# 5. AVVIO SIMULATORE C++ (DISABILITATO IN AVVIO AUTOMATICO)
# ==============================================================================
echo "[5/5] [C++] Il simulatore C++ è in standby (in attesa di comando dal Pannello Web)."
# cd "$BASE_DIR/Starting Process/Nicol/build"

echo "========================================================================"
echo " ECOSISTEMA ONLINE! I log di tutti i moduli confluiranno qui sotto:"
echo " (Premi CTRL+C in qualsiasi momento per terminare lo script)"
echo "========================================================================"
sleep 1

wait $SPRING_PID