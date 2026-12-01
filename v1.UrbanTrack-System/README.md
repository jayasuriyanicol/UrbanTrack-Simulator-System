# UrbanTrack v1

<p align="center">
  <img src="FE/urban-track-web/src/assets/logo-bus/urbantrack-logo-navy.png" alt="UrbanTrack logo" width="260">
</p>

UrbanTrack v1 is the current and complete release of the UrbanTrack real-time urban transport monitoring system. It combines a bus simulator, a Java backend, a React frontend, and a MySQL database to monitor routes, stops, buses, and real-time positions.

## Repository Structure

- **BE/** – Java and Spring Boot backend. It manages authentication, application data, REST APIs, WebSocket communication, and database access.
- **FE/** – React web application. It provides the interactive map, bus information, Control Room, login area, and real-time interface.
- **UrbanTrack-Engine/** – C++ GPS simulation engine. It calculates bus positions and sends route updates to the backend.
- **DB/** – MySQL database dumps and SQL scripts for creating and initializing the database.
- **docker/** – Docker and Docker Compose configuration for running the main system services.
- **Launch-Script/** – scripts and instructions for starting UrbanTrack locally.
- **DOCS/** – detailed Italian and English technical documentation.

## Technical Documentation

For complete installation details, system architecture, technologies, configuration, and usage instructions, refer to:

- `DOCS/Technical-Documentation-vENG.pdf`
- `DOCS/Technical-Documentation-vITA.pdf`

Additional launch instructions are available in:

- `Launch-Script/ENG_DOCS.md`
- `Launch-Script/ITA_DOCS.md`

## Main Features

- Real-time bus position tracking;
- Interactive route and stop map;
- Bus, route, stop, and passenger-load information;
- Arrival estimates based on GPS position and bus speed;
- Control Room for shift and simulation management;
- Login, registration, email verification, and password reset;
- Docker-based infrastructure.

## Application Preview

| Homepage | Control Room |
|:---:|:---:|
| <img src="FE/urban-track-web/src/assets/application-images/homepage.png" alt="UrbanTrack homepage" width="100%"> | <img src="FE/urban-track-web/src/assets/application-images/control-room-active.png" alt="UrbanTrack active Control Room" width="100%"> |

| Real-Time Map | Bus Details |
|:---:|:---:|
| <img src="FE/urban-track-web/src/assets/application-images/real-time.png" alt="UrbanTrack real-time map" width="100%"> | <img src="FE/urban-track-web/src/assets/application-images/details-bus.png" alt="UrbanTrack bus details" width="100%"> |

| Bus Stop Information | Detailed Bus Information |
|:---:|:---:|
| <img src="FE/urban-track-web/src/assets/application-images/bus-stop-info.png" alt="UrbanTrack bus stop information" width="100%"> | <img src="FE/urban-track-web/src/assets/application-images/bus-details-info.png" alt="UrbanTrack detailed bus information" width="100%"> |

## Technologies

- **Frontend:** React, JavaScript, Leaflet
- **Backend:** Java, Spring Boot, Spring Data JPA, Spring Security
- **Database:** MySQL
- **Simulator:** C++
- **Real-time communication:** WebSocket and STOMP
- **Infrastructure:** Docker and Docker Compose

## Getting Started

First, check the launch instructions in `Launch-Script/` and the technical documentation in `DOCS/`. These documents contain the required configuration and startup steps for the complete system.

## Version and Authors

UrbanTrack v1 is the current release, developed by:

- Nicol Jayasuriya
- Cristiano Coccia

## Last Modified

December 1st, 2026 at 18:04 pm
