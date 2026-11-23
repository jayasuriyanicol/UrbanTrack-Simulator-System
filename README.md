# UrbanTrack Simulator System

<div style="text-align: center;">
  <img src="v1.UrbanTrack-System/FE/urban-track-web/src/assets/logo-bus/urbantrack-logo-navy.png" alt="UrbanTrack logo" style="width: 260px; height: auto;">
</div>

UrbanTrack is a real-time urban transport monitoring system. It combines a bus simulator, a Java backend, a React frontend, and a MySQL database to visualize routes, stops, and bus positions.

## Repository Structure

This repository is organized into two main folders:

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

This folder contains **UrbanTrack v1**, the current release of the system.

It is the stable and organized version of the application and includes:

- **BE** – Java and Spring Boot backend;
- **FE** – React web interface;
- **UrbanTrack-Engine** – C++ GPS and bus simulation engine;
- **DB** – database dumps and SQL scripts;
- **docker** – Docker configuration for running the system;
- **Launch-Script** – scripts and instructions for starting the application;
- **DOCS** – technical documentation.

The `v1.UrbanTrack-System` folder should be used as the reference for the current UrbanTrack release.

## Main Features

- Real-time bus position tracking;
- Interactive route and stop map;
- Bus, route, and stop information;
- Passenger load and estimated arrival updates;
- Control Room for starting trips and managing shifts;
- User login, registration, and password recovery;
- Docker-based infrastructure.


<div style="display: flex; justify-content: center; gap: 20px;">
  <img src="v1.UrbanTrack-System/FE/urban-track-web/src/assets/application-images/homepage.png" alt="UrbanTrack homepage screenshot" style="width: 600px; height: auto;">
  <img src="v1.UrbanTrack-System/FE/urban-track-web/src/assets/application-images/real-time.png" alt="UrbanTrack real-time monitoring screenshot" style="width: 600px; height: auto;">
</div>

## Technologies

- **Frontend:** React, JavaScript, Leaflet;
- **Backend:** Java, Spring Boot, Spring Data JPA, Spring Security;
- **Database:** MySQL;
- **Simulator:** C++;
- **Real-time communication:** WebSocket and STOMP;
- **Infrastructure:** Docker and Docker Compose.

## Getting Started

For the current release, refer to the documentation inside `v1.UrbanTrack-System/`. Launch instructions are available in:

- `v1.UrbanTrack-System/Launch-Script/ITA_DOCS.md`
- `v1.UrbanTrack-System/Launch-Script/ENG_DOCS.md`

## Documentation

Additional implementation and workflow documents are available in:

- `implementation-folder/DOCS/`
- `v1.UrbanTrack-System/DOCS/`

## Version & Authors

The current release is **UrbanTrack v1** local version launch, developed by:

- Nicol Jayasuriya
- Cristiano Coccia

## Last Modified

November 23, 2026 at 13:00
