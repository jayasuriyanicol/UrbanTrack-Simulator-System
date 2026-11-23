## WORKFLOW: UrbanTrack Project

> ***DELAY:*** The release is delayed until the end of **November** and the beginning of **December**, as explained below.

### Local Startup (WSL)

Start the environment with `bash ScriptAvvio/run.sh start`. At the first startup, if the fleet and route tables are empty, the script loads the demo dataset from `UrbanTrack DB/dump.sql`. If the database already contains data, it keeps the existing records. The map displays stops and vehicles with available coordinates. From the Control Room, **Schedule Shift** saves the service separately. **Start Run** launches the simulator for the selected buses and route. If no shift has been saved, confirmation is requested before starting. During the run, the selected route is associated with the active buses and supplies data for vehicle cards and arrivals at stops.

Password reset requires an SMTP account configured in the backend `.env` file. Do not add credentials to the repository:

```dotenv
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=sender-address@gmail.com
MAIL_PASSWORD=app-password
MAIL_FROM=sender-address@gmail.com
MAIL_SMTP_AUTH=true
MAIL_SMTP_STARTTLS=true
```

For Gmail, use an app password instead of the normal account password. After changing `.env`, restart the backend with `bash run.sh stop` and `bash run.sh start`. Without SMTP configuration, the backend starts normally, but password reset returns an explicit error.

---

> # WORKFLOW

This document describes the project phases. We will build a complete overview step by step, from the first week of March: **March 9, 2026**, to a final deadline of **~~September 28, 2026~~ -> December 21, 2026**.

The project roles were initially divided as follows:

* **NICOL** -> Backend
* **CRISTIANO** -> Frontend

This division was mainly for the initial stage. Later, we exchanged roles and helped each other remotely when needed.

The project is divided into **chapters** that will be developed over the coming months:

---

> ***IMPORTANT:*** The project closure was delayed until November-December due to:
>
> 1. Limited time caused by **curricular and extracurricular internships** and work commitments.
> 2. GPS simulator management and fixes, including **important real-time improvements** and support for multiple models.
> 3. Summer holidays, from **mid-July to the end of August**.

---

> 1. ~~**STARTING PROCESS**~~ ✔
> 2. ~~**REAL-TIME TEST**~~ ✔
> 3. ~~**ADAPTED TO REALITY**~~ ✔
> 4. **FINAL TEST**

The first two chapters were used to build the system skeleton and test whether everything worked. The next stage focused on improving the interface and adapting it as an outer layer over the working system.

Each chapter includes an estimated month in parentheses. These are estimates based on the internship workload and may change.

It is possible that the project could finish before September. These estimates should therefore be treated with flexibility.

---

> ## 1. STARTING PROCESS (March-April) ✔

The goal of this phase was to establish the **technological foundations** and communication between the systems.

* **Infrastructure Setup (NICOL):** Created a file of real coordinates for the bus routes. Configured the **C++** environment with `cpr/libcurl` for HTTP requests and `nlohmann/json` for data packaging.
* **Simulator and Dataset Setup (CRISTIANO):** Configured the **SQL** database (MySQL or PostgreSQL) to store bus records, routes, and movement history. At the same time, initialized the **Java** backend with **Spring Boot** and **Spring Data JPA**.
* **Goal | Milestone:** Send the first **JSON** packet from the C++ simulator to the Java backend and save it in the database. This was the first step toward C++-to-Java communication.

---

> ## 2. REAL-TIME TEST (May-June) ✔

This phase implemented the **real-time update** logic, which is the core of the project.

* **WebSocket Implementation (NICOL):** Configured **Spring WebSocket (STOMP)** to create a push channel for the frontend and establish a C++ -> DB -> Java communication flow.
* **Leaflet Map Integration (CRISTIANO):** Used the **React/JavaScript** interface and **Leaflet.js** to create an interactive map for displaying and moving the bus icon in real time.
* **Goal:** Establish a request-and-response connection between Java server data and the **smooth movement of the bus icon** on the map through **SockJS/STOMP.js**. At the end of this phase, the system skeleton was complete and interface improvements could begin.

---

> ## 3. ADAPTED TO REALITY ~~(July-August)~~
> ## (September / October / November) ✔

**SEPTEMBER-OCTOBER**

---

During the pre-final phase, the frontend graphical interface was improved:

1. [x] Added a dedicated card for each bus with complete details, including **bus ID and route**.
2. [x] Improved the bus card graphics with UrbanTrack branding.
3. [x] Added real-time features, including the current stop, next stop, and passenger-load index.

**NOVEMBER**

---

4. [x] Added the ability to view buses traveling along each route and open detailed information from the dedicated card.
5. [x] Added stop and route details: run progress, current stop, passed stops, and arrival estimates based on GPS position and actual bus speed.
6. [x] **EXTRA:** Created a Control Room for starting the simulator and managing shift information.
7. [x] **EXTRA:** Created the login, registration, and password reset area using Spring Security and JWT, with a dedicated email service for password reset.

---

> ## FINAL TEST ~~(September)~~
> ## November/December

**NOVEMBER**

---

* [x] **UI/UX and Icons:** Refined the Control Room, warning modals, bus details, and general graphics.
* [x] **Login and Email:** Configured and improved the login area using the Brevo API, including email verification, registration, and password reset. Completed the final checks before release.

Both on the backend and frontend:

* [x] **Error and Logic Management:** Checked the application for possible problems and resolved them.
* [x] **TODO and Comments:** Reviewed remaining TODO items and cleaned the code before release. Used lint tools to verify code quality.
* [x] **Quality Check and Warning Resolution:** Completed the final project verification and addressed:

  1. ***DEPRECATION*** -> Replaced deprecated components with the current supported versions.
  2. ***WARNINGS*** -> Followed good practices and removed unused code and warnings.
  3. ***AGENT CHECK*** -> Used a local agent to identify security and application vulnerabilities before the final release.

## DECEMBER

The final phase includes the definitive project release, with a dedicated folder for the final version and a clear separation from the development folder. Professional Italian and English documentation was prepared for publication on **LinkedIn and GitHub**.

* [ ] ***Documentation and Presentation:*** Write professional application documentation and create a presentation for the final examination. Include a PPT presentation for the application.
* [ ] ***Versioned Release:*** Publish the current agreed version in a dedicated folder, with a dedicated **README** and the project completed but open to future modifications. Keep the workflow in a separate folder for release modifications.
* [ ] ***Public Repository:*** Publish the complete repository for public access and announce the release on relevant platforms.

---