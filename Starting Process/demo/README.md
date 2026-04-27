# 🛠️ Setup e Configurazione Simulatore

> Ultimo aggiornamento DEMO: **Lunedì 27 Aprile ore 20:43**


Qui è presente la teoria per la configurazione dell'ambiente di sviluppo e la gestione del ciclo di build del simulatore **UrbanTrack**.

---

> **ATTENZIONE !**  Ricordati sempre di lanciare il simulatore dal cd corretto, ovvero da dove lo hai installato, sennò darà problemi lanicando i comandi di build e run del simulatore !


## 📋 1. Dipendenze di Sistema
Esegui i seguenti comandi da terminale per installare i compilatori e le librerie necessarie:

```bash
sudo apt update
sudo apt install build-essential cmake git libcurl4-openssl-dev nlohmann-json3-dev
```

---

## 🧩 2. Estensioni VS Code Obbligatorie

Per un'esperienza di sviluppo ottimale, installa le seguenti estensioni dal Marketplace di VSCode di Microsoft:

* **C/C++ (Microsoft)**: Supporto per IntelliSense, navigazione del codice e Debug.
* **CMake Tools (Microsoft)**: Gestione automatizzata della compilazione e integrazione delle librerie.

> **Nota**: Puoi controllare le estensioni installate premendo `CTRL+P` e digitando `@installed`.

---

## 📚 3. Gestione Librerie nel Progetto

Il progetto utilizza due librerie principali gestite tramite CMake:

1.  **nlohmann_json**: Viene cercata localmente nel sistema tramite `find_package`.
2.  **CPR (C++ Requests)**: Gestita tramite `FetchContent`, viene scaricata e compilata automaticamente da GitHub durante la prima configurazione.

---

## ⚙️ 4. Comandi di Compilazione Rapidi
Esegui questi comandi nella cartella *root* del progetto:

| Comando | Descrizione |
| :--- | :--- |
| `rm -rf build` | **Clear**: Elimina la cartella di build per una pulizia totale. |
| `cmake -S . -B build` | **Config**: Rigenera i file di build (usa questo dopo modifiche al `CMakeLists.txt`). |
| `cmake --build build` | **Build**: Compila il codice (usa questo per applicare le modifiche al codice C++). |
| `./build/UrbanTrackSim` | **Run**: Avvia l'eseguibile del simulatore. |

> **Nota**: Ogni volta che effettui una modfica sul simulatore, devi effettuare `cmake --build build` e poi successivamente mettere `./build/UrbanTrackSim`.


---

## 📂 5. Struttura Cartelle
Per il corretto funzionamento del caricamento coordinate, assicurati che la struttura sia la seguente:

* **Cartella root**: Dove risiede l'eseguibile.
* **Cartella `data/`**: Deve contenere il file `percorsoPMaRebibbia.txt` (o il nome configurato nel codice) nella stessa directory da cui lanci il programma.

---
