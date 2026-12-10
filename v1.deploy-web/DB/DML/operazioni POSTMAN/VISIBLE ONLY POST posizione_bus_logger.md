
---

### Tracking Log: Generazione Automatica

> [!IMPORTANTE]
> **ATTENZIONE:** Non eseguire questi `INSERT`. La tabella `posizione_bus_logger` viene popolata automaticamente dal backend Java non appena effettui la `POST` di un nuovo bus in `anagrafica_bus`. 

Questi dati rappresentano ciò che vedrai su **Beekeeper/PSQL Docker** dopo la creazione dei bus o durante l'attività del simulatore C++.

## Perché lo mostriamo solo visivamente?
1.  **Sincronizzazione**: Se inserissi queste righe a mano, la `POST` del bus fallirebbe per "Violazione di chiave primaria", dato che il database proverebbe a creare un ID che hai già occupato.
2.  **Integrità**: Il campo `received` viene gestito dal server (`LocalDateTime.now()`) per garantire che il timestamp sia sempre preciso.


#### **Stato Iniziale (Bus pronti al deposito)**

Quando registri i bus dal 2 al 7, il sistema crea queste righe "vuote", in attesa del segnale GPS:

**Bus 2, 3, 4, 5, 6, 7**
```json
{
  "idBus": 2, // E così via per gli ID 3, 4, 5, 6, 7
  "latitudine": null,
  "longitudine": null,
  "velocitaMezzo": null,
  "statoServizio": "FUORI_SERVIZIO",
  "received": "2026-05-01T14:21:34" 
}
```

#### **Stato Attivo (Esempio Bus 1 in movimento)**
Una volta che il simulatore C++ inizia a inviare dati (come visto nello **Screenshot from 2026-05-01 14-17-26.png**), il record dell'ID 1 si trasforma così:

**Bus 1: In servizio**
```json
{
  "idBus": 1,
  "latitudine": 41.924243,
  "longitudine": 12.568702,
  "velocitaMezzo": 27,
  "statoServizio": "TRAGITTO",
  "received": "2026-05-03T12:25:50"
}
```

---
