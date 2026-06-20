#!/bin/bash

# ==============================================================================
# UrbanTrack - Orchestratore Sequenziale Sincronizzato (Output Diretto su Console)
# ==============================================================================

set -e

# Risolve in modo ASSOLUTO la cartella principale UrbanTrack
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."
BASE_DIR="$(pwd)"

TARGET_COMMAND=$1

# ==============================================================================
# MODALITÀ STOP (Pulisce i processi in base al nome)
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
echo "[1/4] [DOCKER] Avvio del database PostgreSQL..."
cd "$BASE_DIR/docker"
docker compose up -d
sleep 3

# ==============================================================================
# 2. AVVIO BACKEND (Con attesa stringa di avvio direttamente su terminale)
# ==============================================================================
echo "[2/4] [BACKEND] Avvio compilazione ed esecuzione di Spring Boot..."
cd "$BASE_DIR/Starting Process/Cristiano/UrbanTrack-Server"

# Lanciamo Maven e Java stampando direttamente a schermo, usando una pipe per intercettare l'avvio
# Usiamo 'tee' per sdoppiare l'output in un descrittore letto dal ciclo while
exec {stdout_copy}>&1
while IFS= read -r line; do
  echo "$line" >&${stdout_copy}
  if [[ "$line" == *"Started UrbanTrackServerApplication"* ]]; then
    echo "------------------------------------------------------------------------" >&${stdout_copy}
    echo "[SUCCESS] Backend avviato correttamente ed in ascolto!" >&${stdout_copy}
    break
  fi
done < <(mvn package -DskipTests && java -jar target/*.jar 2>&1)

# Spostiamo il processo Java in background per non bloccare lo script, mantenendo l'output libero
java -jar target/*.jar & 2>&1

# ==============================================================================
# 3. AVVIO FRONTEND + APERTURA BROWSER
# ==============================================================================
echo "[3/4] [FRONTEND] Avvio di Vite..."
cd "$BASE_DIR/Real Time Test/Cristiano/urban-track-web"
npm run dev &

sleep 2
echo "[INFO] Apertura della mappa sul browser..."
xdg-open "http://localhost:5173" 2>/dev/null || true

# ==============================================================================
# 4. AVVIO SIMULATORE C++
# ==============================================================================
echo "[4/4] [C++] Avvio del simulatore C++ (UrbanTrackSim)..."
cd "$BASE_DIR/Starting Process/Nicol/build"

echo "========================================================================"
echo " 🎉 ECOISTEMA ONLINE! I log di tutti i moduli confluiranno qui sotto:"
echo " (Premi CTRL+C in qualsiasi momento per terminare lo script)"
echo "========================================================================"
sleep 1

# Eseguiamo il simulatore in primo piano come ultimo processo.
# In questo modo lo script resta attivo sul terminale e vedi scorrere tutto live.
./UrbanTrackSim