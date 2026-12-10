# UrbanTrack - Guida Rapida Avvio Ambiente

## Descrizione

Lo script `run.sh` permette di avviare e arrestare automaticamente l'intero ecosistema UrbanTrack.

Lo script gestisce in sequenza:

* Database PostgreSQL (Docker)
* Backend Spring Boot
* Frontend React/Vite
* Simulatore GPS C++
* Visualizzazione dei log in tempo reale

---

# Prerequisiti

Verificare di avere installato:

* Docker & Docker Compose
* Java JDK
* Maven
* Node.js & npm

Verifica rapida:

```bash
docker --version
docker compose version
java -version
mvn -version
node -v
npm -v

```

---

# Avvio Completo dell'Ambiente

## 1. Posizionarsi nella cartella dello script

Aprire un terminale ed entrare nella cartella contenente lo script:

```bash
cd Launch-Script

```

## 2. Avviare l'intero ecosistema

Eseguire:

```bash
bash run.sh start

```

Lo script eseguirà automaticamente:

1. Avvio Database PostgreSQL tramite Docker
2. Compilazione e avvio Backend Spring Boot
3. Avvio Frontend Vite
4. Apertura automatica del browser
5. Avvio Simulatore C++
6. Visualizzazione dei log GPS in tempo reale

---

# Log Generati

Durante l'esecuzione vengono creati automaticamente i seguenti file:

```text
backend.log
frontend.log
simulatore.log

```

Utili per attività di debug e troubleshooting.

---

# Arresto dell'Ambiente

Per spegnere completamente UrbanTrack eseguire:

```bash
bash run.sh stop

```

Lo script provvederà a:

* Fermare i container Docker
* Terminare Backend Spring Boot
* Terminare Frontend Vite
* Terminare Simulatore C++
* Eliminare i file PID temporanei

Output atteso:

```text
[SUCCESS] Tutto spento correttamente!

```

---

# Note Importanti

## CTRL + C

Durante la visualizzazione dei log del simulatore, premendo:

```bash
CTRL + C

```

si interrompe solamente la visualizzazione nel terminale.

Per spegnere realmente tutti i servizi è necessario eseguire:

```bash
bash run.sh stop

```

## Porta PostgreSQL configurabile

Se la porta `5432` è già occupata, impostare nel file `.env` della cartella `v1.UrbanTrack-System`:

```dotenv
POSTGRES_HOST_PORT=5433
```

Il mapping Docker e il backend locale useranno automaticamente questa porta; PostgreSQL interno al container continua a utilizzare la porta `5432`.

---

# Test di Singoli Componenti

Lo script `run.sh start` avvia **tutto l'ecosistema UrbanTrack**.

Se devi lavorare o fare debug su un singolo componente, **non utilizzare lo script completo**.

### Solo Backend

```bash
mvn spring-boot:run

```

oppure

```bash
java -jar target/*.jar

```

### Solo Frontend

```bash
npm run dev

```

### Solo Simulatore

```bash
./UrbanTrackSim

```

### Solo Database

```bash
docker compose up -d

```

---

# Quando Utilizzarlo

Utilizzare `bash run.sh start` quando:

* Si vuole avviare l'intera piattaforma.
* Si eseguono test end-to-end.
* Si effettuano demo applicative.
* Si vuole simulare il flusso completo GPS → Backend → Frontend.

Per attività di sviluppo quotidiano è consigliato avviare esclusivamente il componente interessato, evitando di consumare risorse inutilmente.

---

# Comandi Principali

Avvio completo:

```bash
bash run.sh start

```

Arresto completo:

```bash
bash run.sh stop

```