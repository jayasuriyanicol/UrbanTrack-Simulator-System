###  ATTENZIONE !
Dato che il tuo `AnagraficaBusServiceImpl` esegue `find.depositoOrThrow`, **assicurati che i depositi siano già presenti nel DB** (tabella `depositi`) con quei nomi esatti (es: "ROMA PONTE MAMMOLO" e "ROMA"), altrimenti l'API risponderà con un errore perché non trova il padre della relazione.

---

**Endpoint:** `http://localhost:8080/api/bus`  
**Metodo:** `POST`  
**Header:** `Content-Type: application/json`

---


#### **Bus 1: Iveco Crossway LE CNG**
```json
{
  "annoImmatricolazione": 2023,
  "capienzaMassima": 70,
  "matricolaBus": "9065",
  "modello": "Iveco Crossway LE CNG",
  "stato": "FUORI_SERVIZIO",
  "targa": "GD393OD",
  "depositoAppartenenza": {
    "comune": "ROMA",
    "nomeDeposito": "ROMA PONTE MAMMOLO"
  }
}
```

#### **Bus 2: Iveco Crossway Mild Hybrid**
```json
{
  "annoImmatricolazione": 2025,
  "capienzaMassima": 65,
  "matricolaBus": "7203",
  "modello": "Iveco Crossway Mild Hybrid",
  "stato": "FUORI_SERVIZIO",
  "targa": "HA524FD",
  "depositoAppartenenza": {
    "comune": "ROMA",
    "nomeDeposito": "ROMA LAURENTINA"
  }
}
```

#### **Bus 3: Solaris InterUrbino 12 (Ostia)**
```json
{
  "annoImmatricolazione": 2018,
  "capienzaMassima": 53,
  "matricolaBus": "6331",
  "modello": "Solaris InterUrbino 12",
  "stato": "FUORI_SERVIZIO",
  "targa": "FAD194LG",
  "depositoAppartenenza": {
    "comune": "OSTIA",
    "nomeDeposito": "OSTIA ANTICA"
  }
}
```

#### **Bus 4: Solaris InterUrbino 12 (Roma)**
```json
{
  "annoImmatricolazione": 2022,
  "capienzaMassima": 53,
  "matricolaBus": "6923",
  "modello": "Solaris InterUrbino 12",
  "stato": "FUORI_SERVIZIO",
  "targa": "GA321KL",
  "depositoAppartenenza": {
    "comune": "ROMA",
    "nomeDeposito": "ROMA LAURENTINA"
  }
}
```

#### **Bus 5: Iveco Crossway Cursor (Ostia)**
```json
{
  "annoImmatricolazione": 2024,
  "capienzaMassima": 63,
  "matricolaBus": "7045",
  "modello": "Iveco Crossway Cursor",
  "stato": "FUORI_SERVIZIO",
  "targa": "GJ214BH",
  "depositoAppartenenza": {
    "comune": "OSTIA",
    "nomeDeposito": "OSTIA ANTICA"
  }
}
```

#### **Bus 6: Iveco Crossway Cursor (Roma)**
```json
{
  "annoImmatricolazione": 2025,
  "capienzaMassima": 63,
  "matricolaBus": "7020",
  "modello": "Iveco Crossway Cursor",
  "stato": "FUORI_SERVIZIO",
  "targa": "GK221AS",
  "depositoAppartenenza": {
    "comune": "ROMA",
    "nomeDeposito": "ROMA PONTE MAMMOLO"
  }
}
```

#### **Bus 7: NeoPlan Skyliner**
```json
{
  "annoImmatricolazione": 2026,
  "capienzaMassima": 85,
  "matricolaBus": "0001",
  "modello": "NeoPlan Skyliner",
  "stato": "FUORI_SERVIZIO",
  "targa": "HF672JK",
  "depositoAppartenenza": {
    "comune": "ROMA",
    "nomeDeposito": "ROMA PONTE MAMMOLO"
  }
}
```

---

