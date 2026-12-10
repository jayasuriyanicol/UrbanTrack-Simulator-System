
###  ATTENZIONE  alla sequenza di inserimento !

Per evitare errori di **Violazione dei Vincoli (Foreign Key)** su Postman, segui rigorosamente questo ordine:
1.  **POST Comuni**: (ROMA, OSTIA, ecc.) - *Fatto nel passaggio precedente.*
2.  **POST Depositi**: (Questi qui sopra).
3.  **POST Bus**: (I 7 bus che abbiamo preparato prima).

---

**Endpoint:** `http://localhost:8080/api/depositi`
**Metodo:** `POST`
**Header:** `Content-Type: application/json`

---

### 🏗️ Lista Body JSON per i Depositi

#### **Deposito 1: OSTIA ANTICA**
```json
{
  "comune": "OSTIA",
  "nomeDeposito": "OSTIA ANTICA"
}
```

#### **Deposito 2: ROMA PONTE MAMMOLO**
```json
{
  "comune": "ROMA",
  "nomeDeposito": "ROMA PONTE MAMMOLO"
}
```

#### **Deposito 3: ROMA LAURENTINA**
```json
{
  "comune": "ROMA",
  "nomeDeposito": "ROMA LAURENTINA"
}
```

#### **Deposito 4: MONITOLA (Tivoli)**
```json
{
  "comune": "TIVOLI",
  "nomeDeposito": "MONITOLA"
}
```

#### **Deposito 5: PALOMBARA SABINA**
```json
{
  "comune": "PALOMBARA",
  "nomeDeposito": "PALOMBARA SABINA"
}
```

---

