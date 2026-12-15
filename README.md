# UrbanTrack Simulator System

<p align="center">
  <img src="v1.UrbanTrack-System/FE/urban-track-web/src/assets/logo-bus/urbantrack-logo-navy.png" alt="UrbanTrack logo" width="260">
</p>

> [!NOTE]
> UrbanTrack is a real-time urban transport monitoring system. It combines a C++ bus simulator, a Java backend, a React frontend, and PostgreSQL to visualize routes, stops, and bus positions.
> The production instance is available at **[urbantrack.eu](https://urbantrack.eu)**.

## Repository Structure

This repository is organized into three main folders:

### `implementation-folder/`

This folder contains the development and implementation materials used to build UrbanTrack.

It includes:

- **Starting Process** – initial backend, frontend, database, and simulator experiments;
- **Real Time Test** – real-time communication tests and web interface work;
- **UrbanTrack DB** – database dumps and SQL scripts;
- **ScriptAvvio** – scripts and instructions for starting the system;
- **DOCS** – technical and workflow documentation.

The contents of this folder represent the project history and the work performed during development.

### `v1.UrbanTrack-System/`

This folder contains **UrbanTrack v1.1.x**, the current stable local release of the system.

It is the stable and organized version of the application and includes:

- **BE** – Java and Spring Boot backend;
- **FE** – React web interface;
- **UrbanTrack-Engine** – C++ GPS and bus simulation engine;
- **DB** – PostgreSQL dumps and SQL scripts;
- **docker** – PostgreSQL, backend, and frontend Docker configuration;
- **Launch-Script** – scripts and instructions for starting the application;
- **DOCS** – technical documentation.

The `v1.UrbanTrack-System` folder is the reference for local development and testing of the current UrbanTrack release.

### `v1.deploy-web/`

This folder contains the production deployment configuration used for the public instance available at `https://urbantrack.eu`.

It includes:

- **Dockerfile.backend** – backend image with Java 17 and the C++ simulator;
- **Dockerfile.frontend** – multi-stage Node/Nginx frontend image;
- **Caddyfile** – HTTPS and reverse-proxy configuration;
- **docker-compose.prod.yml** – production services, networks, and persistent volumes;
- **.env.prod.example** – template for production environment variables;
- **deploy/** – production Nginx configuration;
- isolated copies of **BE/**, **FE/**, **UrbanTrack-Engine/**, **DB/**, **Launch-Script/**, and **DOCS/**.

The `v1.deploy-web` folder is optimized for deployment on Oracle Cloud with Docker Compose and Caddy. Secrets must be provided through the untracked `.env.prod` file.

## Main Features

- Real-time bus position tracking;
- Interactive route and stop map;
- Bus, route, and stop information;
- Passenger load and estimated arrival updates;
- Control Room for authenticated operators to start trips and manage shifts;
- User login, registration, email verification, and password recovery;
- Email verification and Brevo integration;
- Docker-based infrastructure;
- Production HTTPS deployment with Caddy and Nginx.

## Technologies

- **Frontend:** React, JavaScript, Leaflet;
- **Backend:** Java, Spring Boot, Spring Data JPA, Spring Security;
- **Database:** PostgreSQL and Flyway;
- **Simulator:** C++;
- **Real-time communication:** WebSocket and STOMP;
- **Infrastructure:** Docker, Docker Compose, Nginx, and Caddy.

## Getting Started

For local development, refer to the documentation inside `v1.UrbanTrack-System/`. Launch instructions are available in:

- `v1.UrbanTrack-System/Launch-Script/ITA_DOCS.md`
- `v1.UrbanTrack-System/Launch-Script/ENG_DOCS.md`

For the web production environment, refer to:

- `v1.deploy-web/README.md`
- `v1.deploy-web/.env.prod.example`
- `v1.deploy-web/docker-compose.prod.yml`

## Documentation

Additional implementation and workflow documents are available in:

- `implementation-folder/DOCS/`
- `v1.UrbanTrack-System/DOCS/`
- `v1.deploy-web/DOCS/`

## Version & Authors

The current release is **UrbanTrack v1.1.x**, with local and production configurations, developed by:

- Nicol Jayasuriya
- Cristiano Coccia

## Last Modified

`December 15, 2026 at 11:45 am`

---
ㅤ<h3 align="center"> Powered and Developed  by ```Nicol Jayasuriya & Cristiano Coccia```</h3>

