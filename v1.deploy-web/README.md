# UrbanTrack Production Deployment

<p align="center">
  <img src="FE/urban-track-web/src/assets/logo-bus/urbantrack-logo-navy.png" alt="UrbanTrack logo" width="260">
</p>

This directory contains the production-oriented UrbanTrack stack deployed on
**Oracle Cloud Infrastructure Always Free** at **https://urbantrack.eu**.

The release uses Docker Compose, Caddy, Nginx, PostgreSQL, Spring Boot, React,
and the C++ GPS simulator. Caddy terminates HTTPS automatically and routes the
public traffic to the internal services.

The `v1.deploy-web` directory is the production counterpart of
`v1.UrbanTrack-System`, which remains the reference for local development.

## Architecture

```text
Internet
   |
   | HTTPS / WebSocket
   v
Caddy :80/:443
   |-- /api/* and /socket/bus* --> backend:8080
   `-- all other requests -------> frontend:80
                                      |
                                  React SPA

backend:8080
   |-- PostgreSQL on internal network
   `-- UrbanTrackSim C++ executable
```

Only Caddy publishes ports `80` and `443`. PostgreSQL and the backend are
available exclusively on the internal Docker network.

## Structure

- `BE/` — Spring Boot backend;
- `FE/` — React/Vite frontend;
- `UrbanTrack-Engine/` — C++ GPS simulator and route files;
- `DB/` — PostgreSQL schema/data scripts;
- `Launch-Script/` — local operational and launch references;
- `DOCS/` — technical documentation;
- `Dockerfile.backend` — Java 17 backend and simulator image;
- `Dockerfile.frontend` — Node build and Nginx image;
- `Caddyfile` — HTTPS and reverse-proxy configuration;
- `docker-compose.prod.yml` — production stack;
- `.env.prod.example` — environment-variable template.

## Initial deployment

```bash
cd v1.deploy-web
cp .env.prod.example .env.prod
```

Replace every placeholder in `.env.prod`, particularly:

- `POSTGRES_PASSWORD`;
- `JWT_SECRET`;
- `SIMULATOR_SECRET`;
- `BREVO_API_KEY`;
- verified `MAIL_FROM` address;
- `SPRING_DATASOURCE_PASSWORD`.

Use long random secrets in production. Never commit `.env.prod`.

Configure the Oracle instance before startup:

1. point `urbantrack.eu` to the public IP;
2. allow inbound TCP ports `80` and `443`;
3. allow the same ports in the instance firewall;
4. configure Brevo or SMTP credentials;
5. keep `.env.prod` readable only by the deployment user.

Start the complete stack:

```bash
docker compose --env-file .env.prod \
  -f docker-compose.prod.yml \
  up -d --build
```

## Verification

```bash
docker compose --env-file .env.prod \
  -f docker-compose.prod.yml \
  ps

curl -I https://urbantrack.eu
curl -I https://urbantrack.eu/assets/urbantrack-logo-navy.png
curl -fsS https://urbantrack.eu/actuator/health
```

The expected states are:

- all containers healthy/running;
- the logo response uses `content-type: image/png`;
- health returns a successful JSON response.

## Updating the deployment

After updating this directory:

```bash
docker compose --env-file .env.prod \
  -f docker-compose.prod.yml \
  build backend frontend

docker compose --env-file .env.prod \
  -f docker-compose.prod.yml \
  up -d --force-recreate backend frontend caddy
```

Avoid deleting volumes. PostgreSQL data is stored in the persistent
`postgres_data` volume and survives normal container restarts, rebuilds,
and `docker compose down`.

Do not use:

```bash
docker compose down -v
```

because it removes the persistent database volume.

## Database initialization

On the first startup of an empty PostgreSQL volume, Docker executes:

1. `BE/UrbanTrack-Server/src/main/resources/db/migration/V1__baseline.sql`;
2. `DB/dump.sql`.

These initialization scripts are not rerun against an existing volume. Future
schema changes must be delivered through Flyway migrations.

## Production email branding

Emails load the public logo from:

```text
https://urbantrack.eu/assets/urbantrack-logo-navy.png
```

The URL can be overridden with:

```dotenv
MAIL_LOGO_URL=https://urbantrack.eu/assets/urbantrack-logo-navy.png
```

Previously sent emails are immutable. Send a new verification or reset email
after changing email templates.

## Frontend environment

The frontend image is built with:

```dotenv
VITE_API_URL=https://urbantrack.eu
VITE_WS_URL=https://urbantrack.eu
VITE_FORCE_LOGOUT_ON_START=false
```

Development still supports relative `/api` and `/socket/bus` paths through
the Vite proxy.

## Technologies

- React, Vite, Mantine and Leaflet;
- Java 17, Spring Boot, Spring Security and Flyway;
- PostgreSQL 15;
- WebSocket, STOMP and SockJS endpoint compatibility;
- C++ GPS simulator;
- Nginx, Caddy and Docker Compose.

## Version

Current production release: **UrbanTrack v1.1.x**.

## Last Modified

`December 15, 2026 at 11:45 am`

## Authors

Developed by **Nicol Jayasuriya** and **Cristiano Coccia**.
