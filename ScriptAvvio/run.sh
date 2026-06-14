#!/bin/bash

# ==============================================================================
# UrbanTrack - Orchestratore Sequenziale Sincronizzato con Visualizzazione Simulatore
# ==============================================================================

set -e

# Risolve in modo ASSOLUTO la cartella principale UrbanTrack
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."
BASE_DIR="$(pwd)"

TARGET_COMMAND=$1

# File temporanei per salvare i PID dei processi
PID_BE="$BASE_DIR/.backend.pid"
PID_FE="$BASE_DIR/.frontend.pid"
PID_SIM="$BASE_DIR/.simulatore.pid"

# ==============================================================================
# MODALITÀ STOP (Pulisce tutto)
# ==============================================================================
if [ "$TARGET_COMMAND" == "stop" ]; then
  echo "[INFO] [TEARDOWN] Inizio spegnimento dell'ambiente..."
  if [ -d "$BASE_DIR/docker" ]; then
    cd "$BASE_DIR/docker" && docker compose down || true
  fi
  if [ -f "$PID_BE" ]; then kill $(cat "$PID_BE") 2>/dev/null || true; rm -f "$PID_BE"; fi
  if [ -f "$PID_FE" ]; then pkill -P $(cat "$PID_FE") 2>/dev/null || true; kill $(cat "$PID_FE") 2>/dev/null || true; rm -f "$PID_FE"; fi
  if [ -f "$PID_SIM" ]; then kill $(cat "$PID_SIM") 2>/dev/null || true; rm -f "$PID_SIM"; fi
  pkill -f "UrbanTrack-Server" || true
  pkill -f "simulatore_app" || true
  pkill -f "UrbanTrackSim" || true
  killall -9 node 2>/dev/null || true
  echo "[SUCCESS] Tutto spento correttamente!"
  exit 0
fi

if [ "$TARGET_COMMAND" != "start" ]; then
  echo "[ERROR] Sintassi corretta: bash run.sh start|stop"
  exit 1
fi

# Pulisce i vecchi log prima di partire
rm -f "$BASE_DIR/backend.log" "$BASE_DIR/frontend.log" "$BASE_DIR/simulatore.log"

# ==============================================================================
# 1. AVVIO DATABASE
# ==============================================================================
echo "[1/4] [DOCKER] Avvio del database PostgreSQL..."
cd "$BASE_DIR/docker"
docker compose up -d
sleep 3

# ==============================================================================
# 2. AVVIO BACKEND + LOG IN TEMPO REALE
# ==============================================================================
echo "[2/4] [BACKEND] Avvio compilazione ed esecuzione di Spring Boot..."
cd "$BASE_DIR/Starting Process/Cristiano/UrbanTrack-Server"

echo "=== AVVIO LOG SPRING BOOT ===" > "$BASE_DIR/backend.log"
mvn package -DskipTests >> "$BASE_DIR/backend.log" 2>&1 && java -jar target/*.jar >> "$BASE_DIR/backend.log" 2>&1 &
echo $! > "$PID_BE"

echo "[INFO] Visualizzazione log di Spring Boot in corso. Attendi l'avvio..."
echo "------------------------------------------------------------------------"

while IFS= read -r line; do
  echo "$line"
  if [[ "$line" == *"Started UrbanTrackServerApplication"* ]]; then
    echo "------------------------------------------------------------------------"
    echo "[SUCCESS] Backend avviato correttamente ed in ascolto!"
    break
  fi
done < <(tail -f -n +1 "$BASE_DIR/backend.log")

# ==============================================================================
# 3. AVVIO FRONTEND + APERTURA BROWSER
# ==============================================================================
echo "[3/4] [FRONTEND] Avvio di Vite in background..."
cd "$BASE_DIR/Real Time Test/Cristiano/urban-track-web"
npm run dev > "$BASE_DIR/frontend.log" 2>&1 &
echo $! > "$PID_FE"

sleep 2
echo "[INFO] Apertura della mappa sul browser..."
xdg-open "http://localhost:5173" 2>/dev/null || true

# ==============================================================================
# 4. AVVIO SIMULATORE C++ WITH LIVE MONITORING
# ==============================================================================
echo "[4/4] [C++] Avvio del simulatore C++ (UrbanTrackSim)..."
cd "$BASE_DIR/Starting Process/Nicol/build"

# Lancio del simulatore reindirizzando l'output sul file di log
./UrbanTrackSim > "$BASE_DIR/simulatore.log" 2>&1 &
echo $! > "$PID_SIM"

echo "========================================================================"
echo " ✅ ECOISTEMA ONLINE! Visualizzazione log GPS del Simulatore C++ in corso:"
echo " (Premi CTRL+C in qualsiasi momento per fermare la visualizzazione)"
echo "========================================================================"
sleep 1

# Mostra in primo piano l'output del simulatore C++
tail -f "$BASE_DIR/simulatore.log"