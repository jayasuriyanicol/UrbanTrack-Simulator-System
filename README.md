
## WORKFLOW: Progetto UrbanTrack

## Avvio locale (WSL)

Avviare l'ambiente con `bash ScriptAvvio/run.sh start`. Al primo avvio, se le tabelle della flotta e dei percorsi sono vuote, lo script carica il dataset demo da `UrbanTrack DB/dump.sql`; se il database contiene già dati, li conserva. La mappa mostra le fermate e i mezzi con coordinate disponibili. Per ricevere nuove posizioni GPS, autenticarsi e avviare il simulatore dalla Control Room selezionando autobus e tracciato.

Il reset della password richiede un account SMTP configurato nel file `.env` del backend (non inserire le credenziali nel repository):
```dotenv
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=indirizzo-mittente@gmail.com
MAIL_PASSWORD=password-per-app
MAIL_FROM=indirizzo-mittente@gmail.com
MAIL_SMTP_AUTH=true
MAIL_SMTP_STARTTLS=true
```
Per Gmail usare una password per le app, non la password normale dell'account. Dopo aver modificato `.env`, riavviare il backend con `bash run.sh stop` e `bash run.sh start`. Senza configurazione SMTP il backend si avvia normalmente, ma il reset restituisce un errore esplicito.

Questo è il documento che riguarda le fasi del progetto che avviamo, in queste fasi andremo a costruire passo per passo "**una panoramica**" dei punti di ciò che ci accompagnerà dalla prima settimana di Marzo: **09 Marzo 2026** ad un massimo scadere del **~~28 Settembre 2026~~** -> **21 Dicembre 2026**. 

La mia intenzione era quella di suddividere per prima cosa i ruoli:

* **NICOL** -> Backend 


* **CRISTIANO** -> Frontend 


Naturalmente questo all'inizio, poi successivamente andremo a scambiarci e aiutarci in modalità remoto insieme tutto quanto. 


Ho deciso di procedere nella seguente maniera, instaurando delle sorte di "**CAPITOLI**" che dovremo man mano scrivere nei mesi che verranno. Qui i capitoli del Progetto:

> *IMPORTANTE - :* Slittamento fino a Novembre - Dicembre per la chiusura del progetto, dovuto alla gestione/fix del simulatore GPS e anche allo stop delle vacanze estive / tirocinio, ma anche per l'aggiunta di miglioramenti e bug fix sull'applicativo.


1.  ~~**STARTING PROCESS**~~  ✔
2.  ~~**REAL TIME TEST**~~  ✔
3. **ADAPTEE TO THE REALITY**
4. **FINAL TEST**


I primi due capitoli saranno utilizzati per procedere con la stesura del codice come **scheletro del sistema**, con dei test reali per vedere se tutto funzia. La seconda trance sarà sull'**abbellimento** e cercare di adattare questa bellezza come sorta di cappotto allo scheletro che vi sarà sotto che avremo risolto nella prima trance. 

Vorrei aggiungere che ad ogni capitolo ho aggiunto il mese fra parentesi che rappresenta una **STIMA** dei mesi nella quale andremo a lavorare da remoto, proporzionato comunque al lavoro dello stage. 
Quindi è possibile che finiremo tutto anche prima di settembre sia chiaro, ciò è sempre una stima che va presa con le pinze.

---

~~## 1.  STARTING PROCESS (Marzo - Aprile)~~  ✔

L'obiettivo di questa fase è stabilire le **fondamenta tecnologiche** e il "dialogo" tra i sistemi. 

* **Setup Infrastruttura (NICOL):** Creazione del file di coordinate reali (percorso del bus). Configurazione dell'ambiente **C++** con librerie `cpr/libcurl` per l'invio HTTP e `nlohmann/json` per l'impacchettamento dati. 


* **Setup Simulatore & Dataset (CRISTIANO):** Configurazione del database **SQL** (MySQL o PostgreSQL) per l'archiviazione di anagrafica bus, linee e storico movimenti. Nello stesso momento procederai anche con l'inizializzazione del backend **Java** con **Spring Boot** e **Spring Data JPA**, roba che alla fine abbiamo già fatto. 


* **Obiettivo | Milestone:** Quello di giungere ad un primo invio di un pacchetto **JSON** dal simulatore C++ (cosa che con Java -> Java sappiamo fare ma non con C++ -> Java) al backend Java con salvataggio su DB. 



---

~~## 2.  REAL-TIME TEST (Maggio - Giugno)~~  ✔

In questa parte implementeremo la logica di **aggiornamento in tempo reale**, proprio il cuore di quello che rappresenta il progetto. 

* **Implementazione WebSocket (NICOL):** Configurazione di **Spring WebSocket (STOMP)** per creare un canale "push" verso il frontend, quindi creando un ponte tipo JDBC da C++ -> DB -> Java. 


* **Integrazione Mappa Leaflet (CRISTIANO):** Siccome sei ferrato con lo sviluppo dell'interfaccia **React/JS** ho deciso di affidarti questa parte utilizzando e mettendoti alla prova con questa nuova: **Maps** o **Leaflet.js** per la mappa interattiva su cui poi dovremo far viaggiare in tempo reale l'icona del bus in tempo reale. 


* **Obiettivo:** Quello di avere un collegamento, come una sorta di botta e risposta, tra i dati inviati dal server Java e l'azione che sarà lo **spostamento fluido dell'icona del bus** sulla mappa tramite **SockJS/Stomp.js** (roba che è stata consigliata da Gemini).  Con la conclusione di questa fase saremo finalmente giunti alla realizzazione dello scheletro, così da poter procedere come ti avevo anticipato alla "vestitura" con la sorta di cappotto.



---

## 3.  ADAPTEE TO THE REALITY ~~(LUGLIO/AGOSTO)~~ (SETTEMBRE/OTTOBRE)

**SETTEMBRE**
--- 
Nella parte pre-finale, procedo io per questo mese nell'abbellimento dell'interfaccia grafica, con abbellimento vista FE:

1. - [x] Card dedicata per ogni bus con con tutti i dettagli, quindi passando da **id bus, TRAGITTO** ad info precise.
   
2. - [x] Abbellimento della card in maniera tale da ottenere per ogni card il bus associato con grafica UrbanTrack
   
3. - [x] Aggiunta di funzionalità extra tra cui TEMPO REALE: fermata corrente, fermata successiva, indice tempo reale carico passeggeri.
 
4. - [x] Per ogni fermata possibilità di consultazione dei bus in tragitto sul percorso tale che ad click sulla card dedicata escano dettagli *
   
6. - [x] Dettagli fermata e percorso: avanzamento della corsa, fermata corrente, fermate transitate e stime d'arrivo basati sulla posizione GPS e sulla velocità effettiva del bus.

Successivamente sia lato **BE che FE**:

* - [ ] **Gestione Errori & Logica (NICOL):** Debug dei processi e implementazione della logica per il calcolo dei ritardi o la gestione dei log storici.  


---

**OTTOBRE**
---

* - [ ] **UI/UX & Icone (CRISTIANO):** Rifinuture ancora da comunicare riguardo il **FE**, in 

* **Obiettivo:** Praticamente completare tutto quanto perché poi entriamo nel vivo degli esami finali e non avremo tutto sto tempo da dedicargli. Ed avere quindi già una versione del progetto pronto come se fosse da consegnare. 



---


## 🏁 FINAL TEST ~~(Settembre)~~ NOVEMBRE/DICEMBRE

Fase finale del progetto, procederemo entrambi lavorando sulla **documentazione** da allegare al progetto e pubblicando su **GitHub** il nostro lavoro.

* **Chiusura Documentazione:** Stesura della documentazione e sull'utilizzo del programma in maniera professionale perché noi siamo gente seria non come Marcel, pubblicazione e presentazione del progetto dall'orale dell'esame finale **ITS** insieme alla roba dello stage che abbiamo fatto. 



---
