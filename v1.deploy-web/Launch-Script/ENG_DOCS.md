# UrbanTrack Environment Launcher

## Overview

The `run.sh` script is the official orchestration tool used to start and stop the entire UrbanTrack development ecosystem.

It automatically performs all required startup operations in the correct sequence, ensuring that every component is available before the next one is initialized.

The script manages:

* PostgreSQL Database (Docker)
* Spring Boot Backend
* React/Vite Frontend
* UrbanTrack C++ GPS Simulator
* Process monitoring and log visualization
* Environment shutdown and cleanup

---

# Prerequisites

Before executing the script, ensure that the following software is installed and correctly configured on your machine:

### Required Software

* Docker & Docker Compose
* Java JDK
* Maven
* Node.js & npm
* C++ Runtime Dependencies (required by UrbanTrackSim)

### Verify Installation

```bash
docker --version
docker compose version
java -version
mvn -version
node -v
npm -v

```

---

# Project Structure

The launcher expects the following project structure:

```text
UrbanTrack/
│
├── docker/
│
├── Launch-Script/
│   └── run.sh
│
├── Starting Process/
│   ├── Cristiano/
│   │   └── UrbanTrack-Server
│   │
│   └── Nicol/
│       └── build/
│           └── UrbanTrackSim
│
└── Real Time Test/
    └── Cristiano/
        └── urban-track-web

```

---

# Starting the Environment

## Step 1 - Open a Terminal

Open a terminal and navigate to the folder containing the launcher script.

Example:

```bash
cd v1.UrbanTrack-System/Launch-Script

```

---

## Step 2 - Execute the Startup Command

Launch the complete environment:

```bash
bash run.sh start

```

---

## Step 3 - Startup Sequence

The script will automatically execute the following operations:

### 1. Database Startup

The PostgreSQL container is started through Docker Compose.

```text
[1/4] [DOCKER] Starting PostgreSQL database...

```

---

### 2. Backend Compilation and Startup

The Spring Boot application is compiled using Maven and then executed.

```text
[2/4] [BACKEND] Building and starting Spring Boot...

```

The script continuously monitors the backend logs and waits until the application is fully available.

Startup completion is detected when the following message appears:

```text
Started UrbanTrackServerApplication

```

Example:

```text
[SUCCESS] Backend started successfully!

```

---

### 3. Frontend Startup

The Vite development server is started in background mode.

```text
[3/4] [FRONTEND] Starting Vite...

```

After startup, the application automatically opens the browser:

```text
http://localhost:5173

```

---

### 4. C++ Simulator Startup

The UrbanTrack GPS simulator is launched.

```text
[4/4] [C++] Starting UrbanTrackSim...

```

The simulator output is streamed live directly inside the terminal.

Example:

```text
Vehicle #1 -> Lat: 45.1234 Lon: 9.1234
Vehicle #2 -> Lat: 45.1238 Lon: 9.1240

```

---

# Runtime Logs

The script automatically generates centralized log files in the project root directory:

```text
backend.log
frontend.log
simulatore.log

```

These logs can be inspected for troubleshooting and debugging purposes.

---

# Stopping the Environment

To stop the entire UrbanTrack ecosystem, execute:

```bash
bash run.sh stop

```

The shutdown procedure performs the following operations:

* Stops Docker containers
* Terminates Spring Boot processes
* Terminates Vite processes
* Terminates UrbanTrackSim
* Removes temporary PID files
* Cleans orphan processes

Expected output:

```text
[SUCCESS] Everything stopped successfully!

```

---

# Important Notes

## CTRL + C Behavior

While the simulator logs are being displayed, pressing:

```bash
CTRL + C

```

will stop only the log visualization in the current terminal.

It does **not necessarily stop the running services**.

To correctly shut down the environment, always execute:

```bash
bash run.sh stop

```

## Configurable PostgreSQL port

If port `5432` is already in use, add this setting to the `.env` file in `v1.UrbanTrack-System`:

```dotenv
POSTGRES_HOST_PORT=5433
```

The Docker mapping and the locally started backend will use the configured host port automatically; PostgreSQL inside the container still listens on `5432`.

---

# Testing Specific Components

The launcher is designed to start the **entire UrbanTrack ecosystem**.

For this reason, it should **not** be used when you only need to test a single component.

Examples:

### Backend Development

Instead of launching the entire stack:

```bash
bash run.sh start

```

run only:

```bash
mvn spring-boot:run

```

or

```bash
java -jar target/*.jar

```

---

### Frontend Development

Run only the frontend:

```bash
npm run dev

```

---

### Simulator Development

Run only the simulator:

```bash
./UrbanTrackSim

```

---

### Database Testing

Run only the Docker services:

```bash
docker compose up -d

```

---

# Recommended Usage

Use the launcher when:

* Demonstrating the complete platform
* Performing end-to-end testing
* Validating integration flows
* Testing real-time GPS tracking
* Running the full UrbanTrack ecosystem

Use individual startup commands when:

* Developing backend features
* Debugging frontend components
* Testing simulator logic
* Working on isolated modules

This approach reduces startup time, resource consumption, and debugging complexity.

---

# Summary

The `run.sh` launcher provides a fully automated and synchronized startup procedure for the UrbanTrack platform.

By executing a single command, developers can initialize the complete environment, monitor the startup sequence, access centralized logs, and interact with all application layers without manual intervention.