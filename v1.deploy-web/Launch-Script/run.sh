#!/bin/bash

# ==============================================================================
# UrbanTrack - Orchestratore Sequenziale Sincronizzato (v1)
# ==============================================================================

set -e

# Risolve in modo ASSOLUTO la cartella principale v1.UrbanTrack-System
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
    cd "$BASE_DIR/docker" && docker compose --env-file "$BASE_DIR/.env" down || true
  fi
  echo "[INFO] Interruzione processi Backend, Frontend e Simulatore..."
  pkill -f "UrbanTrack-Server" || true
  pkill -f "spring-boot:run" || true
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
if [ ! -f "$BASE_DIR/.env" ]; then
  echo "[ERROR] File .env mancante in $BASE_DIR"
  exit 1
fi
set -a
source <(tr -d "$(printf '\r')" < "$BASE_DIR/.env")
set +a
docker compose --env-file "$BASE_DIR/.env" up -d postgres

echo "[INFO] Attendo che PostgreSQL sia pronto..."
for attempt in $(seq 1 30); do
  if docker exec "$(docker compose --env-file "$BASE_DIR/.env" ps -q postgres)" pg_isready -U "${POSTGRES_USER:-postgres}" -d "${POSTGRES_DB:-urbantrack_db}" >/dev/null 2>&1; then
    break
  fi
  if [ "$attempt" -eq 30 ]; then
    echo "[ERROR] PostgreSQL non è diventato disponibile entro 30 secondi."
    exit 1
  fi
  sleep 1
done

# ==============================================================================
# 2. AVVIO BACKEND (Singola Invocazione e Attesa dello Startup)
# ==============================================================================
echo "[2/5] [BACKEND] Avvio compilazione ed esecuzione di Spring Boot..."
cd "$BASE_DIR/BE/UrbanTrack-Server"

# Caricamento variabili d'ambiente da .env
if [ -f "$BASE_DIR/.env" ]; then
  set -a
  source <(tr -d "$(printf '\r')" < "$BASE_DIR/.env")
  set +a
fi

# Normalize the secret values
export DB_URL="jdbc:postgresql://127.0.0.1:${POSTGRES_HOST_PORT:-5432}/${POSTGRES_DB:-urbantrack_db}"
DB_PASSWORD="${DB_PASSWORD%$'\r'}"
JWT_SECRET="${JWT_SECRET%$'\r'}"
SIMULATOR_SECRET="${SIMULATOR_SECRET%$'\r'}"
MAIL_USERNAME="${MAIL_USERNAME%$'\r'}"
MAIL_FROM="${MAIL_FROM%$'\r'}"
MAIL_PROVIDER="${MAIL_PROVIDER%$'\r'}"
BREVO_API_KEY="${BREVO_API_KEY%$'\r'}"
export DB_PASSWORD JWT_SECRET SIMULATOR_SECRET MAIL_USERNAME MAIL_FROM MAIL_PROVIDER BREVO_API_KEY

SIM_BUILD_DIR="${SIMULATORE_PATH:-/tmp/urbantrack-simulator-$(printf '%s' "$BASE_DIR" | sha256sum | cut -c1-12)}"
export SIMULATORE_PATH="$SIM_BUILD_DIR"

# Avvio del server reindirizzando stdout/stderr su una Named Pipe (FIFO)
PIPE_FILE="/tmp/urbantrack_backend.pipe"
rm -f "$PIPE_FILE"
mkfifo "$PIPE_FILE"

# Lancio di Java UNA SOLA VOLTA in background
mvn spring-boot:run -Dspring-boot.run.fork=false -DskipTests > "$PIPE_FILE" 2>&1 &
SPRING_PID=$!

# Ricompila automaticamente il backend quando cambiano sorgenti o configurazione.
(
  snapshot="$(find src/main -type f \( -name '*.java' -o -name '*.properties' -o -name '*.yml' -o -name '*.yaml' \) -printf '%T@ %p\n' 2>/dev/null | sort)"
  while kill -0 "$SPRING_PID" 2>/dev/null; do
    current_snapshot="$(find src/main -type f \( -name '*.java' -o -name '*.properties' -o -name '*.yml' -o -name '*.yaml' \) -printf '%T@ %p\n' 2>/dev/null | sort)"
    if [ "$current_snapshot" != "$snapshot" ]; then
      echo "[DEV] Backend change detected: recompiling..."
      if mvn compile -DskipTests; then
        echo "[DEV] Backend recompiled; Spring Boot DevTools will reload it."
      else
        echo "[WARN] Backend compilation failed; keeping the last valid version."
      fi
      snapshot="$current_snapshot"
    fi
    sleep 1
  done
) &
BACKEND_WATCHER_PID=$!

# Lettura live della Pipe per attendere il completamento dell'avvio
exec {stdout_copy}>&1
BACKEND_STARTED=0
while IFS= read -r line; do
  echo "$line" >&${stdout_copy}
  if [[ "$line" == *"Started UrbanTrackServerApplication"* ]]; then
    echo "------------------------------------------------------------------------" >&${stdout_copy}
    echo "[SUCCESS] Backend avviato correttamente ed in ascolto!" >&${stdout_copy}
    BACKEND_STARTED=1
    break
  fi
done < "$PIPE_FILE"

if [ "$BACKEND_STARTED" -ne 1 ]; then
  echo "[ERROR] Il backend si è arrestato prima di completare l'avvio." >&${stdout_copy}
  kill "$BACKEND_WATCHER_PID" 2>/dev/null || true
  if wait "$SPRING_PID"; then
    :
  fi
  exit 1
fi

# SEED Data to versionate a demo DB
SEED_DATA_COUNT=$(docker exec "$(docker compose --env-file "$BASE_DIR/.env" -f "$BASE_DIR/docker/docker-compose.yml" ps -q postgres)" psql -U "${DB_USERNAME:-postgres}" -d "${POSTGRES_DB:-urbantrack_db}" -tAc \
  "SELECT (SELECT COUNT(*) FROM comune) + (SELECT COUNT(*) FROM deposito) + (SELECT COUNT(*) FROM anagrafica_bus) + (SELECT COUNT(*) FROM fermata) + (SELECT COUNT(*) FROM linea) + (SELECT COUNT(*) FROM percorso_linea) + (SELECT COUNT(*) FROM posizione_bus_logger) + (SELECT COUNT(*) FROM turni_servizio)")
if [ "$SEED_DATA_COUNT" = "0" ]; then
  echo "[INFO] Database vuoto: caricamento del dataset demo..."
  docker exec -i "$(docker compose --env-file "$BASE_DIR/.env" -f "$BASE_DIR/docker/docker-compose.yml" ps -q postgres)" psql --single-transaction -v ON_ERROR_STOP=1 -U "${DB_USERNAME:-postgres}" -d "${POSTGRES_DB:-urbantrack_db}" \
    < "$BASE_DIR/DB/dump.sql"
  docker exec "$(docker compose --env-file "$BASE_DIR/.env" -f "$BASE_DIR/docker/docker-compose.yml" ps -q postgres)" psql -v ON_ERROR_STOP=1 -U "${DB_USERNAME:-postgres}" -d "${POSTGRES_DB:-urbantrack_db}" -c "
    SELECT setval(pg_get_serial_sequence('anagrafica_bus', 'id_bus'), COALESCE(MAX(id_bus), 1), MAX(id_bus) IS NOT NULL) FROM anagrafica_bus;
    SELECT setval(pg_get_serial_sequence('fermata', 'id_fermata'), COALESCE(MAX(id_fermata), 1), MAX(id_fermata) IS NOT NULL) FROM fermata;
    SELECT setval(pg_get_serial_sequence('linea', 'id_linea'), COALESCE(MAX(id_linea), 1), MAX(id_linea) IS NOT NULL) FROM linea;
    SELECT setval(pg_get_serial_sequence('percorso_linea', 'id_percorso_linea'), COALESCE(MAX(id_percorso_linea), 1), MAX(id_percorso_linea) IS NOT NULL) FROM percorso_linea;
    SELECT setval(pg_get_serial_sequence('posizione_bus_logger', 'id_log'), COALESCE(MAX(id_log), 1), MAX(id_log) IS NOT NULL) FROM posizione_bus_logger;
    SELECT setval(pg_get_serial_sequence('turni_servizio', 'id_turno'), COALESCE(MAX(id_turno), 1), MAX(id_turno) IS NOT NULL) FROM turni_servizio;"
else
  echo "[INFO] Database già popolato: il dataset esistente viene mantenuto."
fi

cat "$PIPE_FILE" >&${stdout_copy} &

# ==============================================================================
# 3. BUILD DEL SIMULATORE C++ (Evita binari stantii)
# ==============================================================================
echo "[3/5] [C++] Compilazione del simulatore..."
cd "$BASE_DIR/UrbanTrack-Engine"
if [ ! -f "$SIM_BUILD_DIR/CMakeCache.txt" ]; then
  cmake -S . -B "$SIM_BUILD_DIR"
fi
cmake --build "$SIM_BUILD_DIR" --parallel "$(nproc)"
mkdir -p "$SIM_BUILD_DIR/data"
if compgen -G "$BASE_DIR/UrbanTrack-Engine/data/*.txt" > /dev/null; then
  cp "$BASE_DIR/UrbanTrack-Engine/data"/*.txt "$SIM_BUILD_DIR/data/"
fi

# ==============================================================================
# 4. AVVIO FRONTEND + APERTURA BROWSER
# ==============================================================================
echo "[4/5] [FRONTEND] Avvio di Vite..."
cd "$BASE_DIR/FE/urban-track-web"

# node_modules potrebbe essere stato installato da Windows e contenere binding nativi incompatibili con WSL.
if ! node --input-type=module -e 'import("vite")' >/dev/null 2>&1; then
  echo "[INFO] Dipendenze frontend non compatibili con WSL: installazione da package-lock.json..."
  npm ci --include=optional
fi

npm run dev -- --host 0.0.0.0 &
VITE_PID=$!

FRONTEND_READY=0
for attempt in $(seq 1 30); do
  if curl --silent --fail http://127.0.0.1:5173/ >/dev/null; then
    FRONTEND_READY=1
    break
  fi

  if ! kill -0 "$VITE_PID" 2>/dev/null; then
    break
  fi
  sleep 1
done

if [ "$FRONTEND_READY" -ne 1 ]; then
  echo "[ERROR] Vite non si è avviato o non risponde su http://localhost:5173."
  kill "$SPRING_PID" 2>/dev/null || true
  kill "$BACKEND_WATCHER_PID" 2>/dev/null || true
  exit 1
fi

echo "[INFO] Apertura della mappa sul browser..."
xdg-open "http://localhost:5173?urbantrack_launch=1" 2>/dev/null || true

# ==============================================================================
# 5. AVVIO SIMULATORE C++ (DISABILITATO IN AVVIO AUTOMATICO)
# ==============================================================================
echo "[5/5] [C++] Il simulatore C++ è in standby (in attesa di comando dal Pannello Web)."
# cd "$BASE_DIR/UrbanTrack-Engine/build"

echo "========================================================================"
echo " ECOSISTEMA ONLINE! I log di tutti i moduli confluiranno qui sotto:"
echo " (Premi CTRL+C in qualsiasi momento per terminare lo script)"
echo "========================================================================"
sleep 1

wait $SPRING_PID
