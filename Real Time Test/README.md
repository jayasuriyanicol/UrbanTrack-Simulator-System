
# 2. REAL-TIME TEST (Maggio - Giugno)

Questa è la seconda fase del progetto, che richiederà però ancora qualche set-up dal primo (**STARTING PROCESS**), quasi concluso.
 
Il **REAL-TIME TEST** reppresenterà il "sistema nervoso" di **UrbanTrack**. L'obiettivo è trasformare il sistema da quello che abbiamo visto in precendenza come backend, la creazione di un ponte con lo scheletro del frontend.

Quindi passiamo da dei semplici dati ad uno scheletro, tengo a specificare ancora uno scheletro, dove utilizzeremo la *DEMO* del simulatore con una piattaforma di monitoraggio attivo, dove il dato si muove con la mappa React in tot secondi.

- Implementazione logica di comunicazione **Push** (Server -> Client)
- Sincronizzazione tra Database e WebSocket
- Gestione della fluidità dei Marker (icona bus) sulla mappa
- Testing della corretta latenza di rete tra i vari componenti

---

## Panoramica del Flusso Dati (Il Ponte Real-Time)

Il collegamento non sarà più una semplice richiesta "a domanda", ma un flusso continuo:
1. **C++**: Invia pacchetti HTTP PUT al Backend ogni X (10-30) secondi.
2. **Java (Service)**: Riceve il dato, lo persiste nel DB e contemporaneamente lo "spara" nel broker WebSocket.
3. **WebSocket (STOMP)**: Notifica istantaneamente tutti i client Frontend connessi.
4. **Frontend (React)**: Riceve il pacchetto e aggiorna la posizione dell'icona senza ricaricare la pagina.

> **NOTA**: Devono ancora essere implementate le fermate, quindi la demo che adesso Cristiano utilizzerai sarà solo su punti stabiliti tra **capolinea A e B.**

---

## TASK per il REAL-TIME TEST di Maggio - Giugno

### Task Nicol: Il Ponte e le WebSocket (Backend)

Il mio compito, sarà quello di creare l'infrastruttura di messaggistica. Ovvero dovrò fare in modo che Java non sia solo un trasmettitore ad occasione verso il DB, ma un "trasmettitore radio" attivo.
Quindi creando una continua connessione, se cade la connessione, cade il simulatore con un messaggio di errore.

Sarà quindi, diviso in:

#### 1. Configurazione Spring WebSocket (STOMP)

- **Message Broker**: Configurare un `MessageBrokerRegistry` per gestire i prefissi dei messaggi (es. `/topic/bus-positions`).
- **Endpoint**: Creare un punto di ingresso `sockjs` per permettere la connessione dal frontend.

#### 2. Integrazione Service-to-Push

- **SimpMessagingTemplate**: Iniettare questa classe nel Service esistente. Ogni volta che il metodo `aggiornaPosizione` (chiamato dal C++) viene eseguito, deve invocare `convertAndSend`.
- **Logica di Conversione**: Assicurarsi che il DTO inviato via WebSocket sia leggero per massimizzare la velocità.

#### 3. C++ Tuning (Networking)

- Ottimizzazione del simulatore per invii più frequenti (testare sleep da 10 a 30 secondi) per verificare la tenuta del canale WebSocket.

---

### Task Cristiano: La Mappa Interattiva (Frontend)

Mentre te Cristiano, toccherà passare da **Spring a React/JS**, quindi trasformare le coordinate numeriche in un'esperienza visiva fluida, gestendo la mappa come un vero centro di controllo operativo.

#### 1. Integrazione Leaflet.js + React

- **Setup**: Configurare il `MapContainer` e i `TileLayer` (OpenStreetMap/CartoDB).

- **Marker Dinamici**: Creare componenti Marker che utilizzano icone personalizzate (SVG del bus) che cambiano colore o rotazione in base allo stato.


#### 2. Client Real-Time (SockJS + Stomp.js)

- **Sottoscrizione**: Implementare il client che si connette al server mio e "ascolta" il canale specifico per ogni bus.
- **State Management**: Gestire lo stato di React per aggiornare solo il bus interessato senza causare il re-render dell'intera mappa.

#### 3. Obiettivo Fluidità (Animate Marker)

- **Interpolazione**: Implementare una logica di transizione fluida tra il **punto A e il punto B**. Il bus non deve "teletrasportarsi", ma scivolare sulla strada tra un aggiornamento e l'altro.

---

## Struttura del Pacchetto Real-Time (JSON Push)

Il messaggio che viaggerà sul canale WebSocket sarà ottimizzato per la velocità, questo è quello che deve apparire come esempio di TEST:

```json
{
  "idBus": 1,
  "matricolaBus": "6783",
  "lat": 41.9210,
  "lon": 12.5647,
  "velocita": 45.5,
  "statoServizio": "TRAGITTO",
  "lastUpdate": "19:11:38"
}
```

---

## Obiettivi TEAM Finali di Fase 2 (Realizzazione Scheletro)

1. **Botta e Risposta**: Verifica che ad ogni "Tick" del simulatore C++, l'icona su React si muova entro 10-30 secondi.
2. **Persistence Check**: Confermare che, nonostante il real-time, i dati vengano correttamente storicizzati su PostgreSQL per analisi future.
3. **Multi-User**: Testare la visualizzazione con più browser aperti contemporaneamente per verificare che il server gestisca i socket multipli.

---

> **Nota TEAM**: Conclusa questa fase avremo finito praticamente il 80% del lavoro, il resto riguarderà **estetica** e altri punti di **sicurezza**.
