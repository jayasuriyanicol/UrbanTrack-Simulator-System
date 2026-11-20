
# 1. STARTING PROCESS (Marzo - Aprile)

Come procederemo in questa prima fase, nella seguente maniera:

- Definizione schema tabelle SQL  
- Struttura del pacchetto JSON (BusID, Lat, Lon)  
- Creazione delle coordinate con file e configurazione ambiente C++  
- Coordinamento C++ con HTTP per inizio della fase 2 -> REAL TIME TEST


> ## Panoramica Sistema

Di seguito la panoramica del progetto che andremo ad svolgere e come tutto comunicherà in maniera armoniosa:

1. **Simulatore (C++)**: Genera e invia le coordinate. 
2. **Backend (Java Spring Boot)**: Riceve, salva e smista i dati.  
3. **Database (SQL)**: Memorizza anagrafica e storico.  
4. **Frontend (React/Leaflet)**: Visualizza il bus sulla mappa.

---

> ## TASK per il STARTING PROCESS di Marzo - Aprile

Tengo a precisare come scritto nel Workflow che il tutto rappresenta una stima e cerca di bilanciare il lavoro che avremo in azienda (stage) e vita privata.  

Ho messo il caso peggiore nel caso fossimo molto occupati. Ma questa roba come per esempio quello che riguarda il tuo task lo potresti finire in meno di due settimane e nel caso potresti darmi una mano con la mia.

---

> ## Task Cristiano

Il tuo compito è costruire il “motore” centrale del sistema, ovvero tutta quella parte che riguarda il Backend. Anche se specificato che te lavori sulla parte del Fronted ho scritto che in queste fasi ci alterniamo, proprio per il fatto che qualcuno è più ferrato su un argomento.

### 1. Database (La Memoria)

- **Setup**: Configurare un’istanza PostgreSQL.

### Modellazione

Per rendere il sistema UrbanTrack professionale e paragonabile a una piattaforma reale come quella di Cotral, dobbiamo strutturare il database in modo che non gestisca solo “punti su una mappa”, ma una vera flotta con una gerarchia logica.

---

> ## Database (SQL)

Un sistema reale separa i dati statici (i mezzi e le linee) dai dati dinamici (i movimenti). Utilizzeremo un approccio relazionale (RDBMS come MySQL o PostgreSQL).

> *INTEGRAZIONE*: Nei mesi successivi, per integrazioni dell'applicativo sono state inserite anche le seguenti tabelle: **email_verification_token, password_reset_token, turni_servizio, utenti**.

### 1. Tabella AnagraficaBus

Questa tabella contiene le informazioni fisse di ogni veicolo.

- **idBus (PK)**: Numero univoco interno (**UNIQUE**), tipologia INTEGER  
- **matricolaBus**: Codice identificativo aziendale (es. `9085`)  
- **targa**: Identificativo legale del mezzo (es. `HA893RM`)  
- **annoImmatricolazione**: (es. `2024`)  
- **modello**: (es. `Solaris InterUrbino, Iveco Crossway Mild Hybrid, ecc.`)  
- **capienzaMassima**: Numero massimo passeggeri  
- **depositoAppartenenza**: (es. `Roma Laurentina, Ostia Lido`)  

- **statoMezzo**: value enum `{SERVIZIO, MANUTENZIONE, FUORI SERVIZIO}`
- *DEFAULT ENUM* -> `FUORI SERVIZIO`.

---

### 2. Tabella Linee

Per avere un sistema serio, i bus devono essere assegnati a un percorso specifico.

- **idLinea (PK)**: Identificativo univoco per la linea (**UNIQUE**)
- **nomeLinea**: (es. `Roma Ponte Mammolo - Tivoli`)  
- **capolineaPartenza / capolineaArrivo**  

---

### 3. Tabella Fermate

- **idFermata (PK)**: Codice univoco per la fermata (es. `14234`) (**UNIQUE**) 
- **nomeFermata**: (es. `FIUMICINO | Via delle Attinie`)  
- **latitudine / longitudine**  
- **comuneAppartenenza**  

---

### 4. Tabella PercorsoLinea

Relazione N..N tra Linea e Fermata.

- **idLinea (FK)**  
- **idFermata (FK)**  
- **sequenzaFermata** (opzionale)  

---

### 5. Tabella PosizioneBusLogger

Contiene i log dello spostamento simulato.

- **idLog (PK)**: auto_increment  
- **idBus (FK)**  
- **lat / long**  
- **received**: timestamp  
- **velocitaMezzo** -> *DEFAULT VALUE* -> **0.0 km/h**. 
- **statoServizio**: value enum `{TRAGITTO, FUORI SERVIZIO, CAPOLINEA, NON DISPONIBILE}`
- *DEFAULT ENUM* -> **CAPOLINEA**. 

---

### Backend Tasks

Quando scriverai le classi Entity Java con Spring Data JPA:

> *INTEGRAZIONE:* Spring Security, per la gestione degli accessi degli utenti, in particolare: *token accesso, gestione timeout e gestione autorizzazioni*

1. **Spring Data JPA**
   - Usa @ManyToOne e @OneToMany

2. **API REST**
   - Creare un RestController per ricevere JSON dal simulatore C++

3. **WebSocket (STOMP)**
   - Configurare push real-time verso la mappa

---

## Task Nicol

Simulatore del sistema (livello basso):

- Matricola nel JSON  
- Payload esteso (stato bus)  
- Dataset coordinate reali  
- Networking (CPR / libcurl)  
- JSON (nlohmann/json)  
- Timing (std::thread ogni X secondi)  

---

## Frontend React (Dashboard di Controllo)

- Pop-up informativi (matricola, linea, anno)  
- Filtri (linea, stato)  
- Mappa interattiva (Leaflet.js)  
- Real-time (SockJS + Stomp.js)  
- UI dinamica (aggiornamento marker)  

---

># Dataset di Esempio

## AnagraficaBus.json

```json
[
  {
    "idBus": 1,
    "matricolaBus": "6783",
    "targa": "FA893RM",
    "annoImmatricolazione": 2019,
    "modello": "Solaris InterUrbino",
    "capienzaMassima": 80,
    "depositoAppartenenza": "Roma Ponte Mammolo",
    "statoMezzo": "SERVIZIO"
  },
  {
    "idBus": 2,
    "matricolaBus": "7202",
    "targa": "HA342DL",
    "annoImmatricolazione": 2026,
    "modello": "Iveco Crossway Mild Hybrid",
    "capienzaMassima": 75,
    "depositoAppartenenza": "Roma Laurentina",
    "statoMezzo": "FUORI SERVIZIO"
  }
]
````

---

## Linee.json

```json
[
  {
    "idLinea": "CO102",
    "nomeLinea": "Roma Ponte Mammolo (MB) - Tivoli - Via Tiburtina",
    "capolineaPartenza": "Roma Ponte Mammolo",
    "capolineaArrivo": "Tivoli Largo Sargat"
  }
]
```

---

## Fermate.json

```json
[
  {
    "idFermata": 14234,
    "nomeFermata": "FIUMICINO | Via delle Attinie",
    "latitudine": 41.7731,
    "longitudine": 12.2321,
    "comuneAppartenenza": "FIUMICINO"
  }
]
```

---

## PosizioneBusLogger.json

```json
[
  {
    "idBus": 1,
    "latitudine": 41.9558,
    "longitudine": 12.7592,
    "received": "2026-03-08T19:15:30Z",
    "velocitaMezzo": 54.5,
    "statoServizio": "TRAGITTO"
  },
  {
    "idBus": 2,
    "latitudine": 41.1233,
    "longitudine": 10.202,
    "received": "2026-03-12T16:49:22Z",
    "velocitaMezzo": 0.0,
    "statoServizio": "CAPOLINEA"
  }
]
```