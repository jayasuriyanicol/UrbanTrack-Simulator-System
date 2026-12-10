
**Endpoint:** `http://localhost:8080/api/linee`  
**Metodo:** `POST`

---

###  Lista Body JSON per le Linee 

In questa fase definiamo l'identità della linea e i suoi capolinea. Nota che `partenza` e `arrivo` sono oggetti che contengono l'ID della fermata corrispondente.

**Linea 1: PONTE MAMMOLO (MB) ➔ REBIBBIA (MB)**
```json
{
  "idLinea": 1,
  "codiceLinea": "RM01",
  "nomeLinea": "PONTE MAMMOLO (MB) - REBIBBIA (MB)",
  "partenza": { "idFermata": 1 },
  "arrivo": { "idFermata": 3 }
}
```

**Linea 2: PONTE MAMMOLO (MB) ➔ MARCO SIMONE**
```json
{
  "idLinea": 2,
  "codiceLinea": "RM02",
  "nomeLinea": "PONTE MAMMOLO (MB) - MARCO SIMONE",
  "partenza": { "idFermata": 1 },
  "arrivo": { "idFermata": 21 }
}
```

**Linea 3: OSTIA LIDO CENTRO ➔ FIUMICINO**
```json
{
  "idLinea": 3,
  "codiceLinea": "RM03",
  "nomeLinea": "OSTIA LIDO CENTRO - FIUMICINO",
  "partenza": { "idFermata": 22 },
  "arrivo": { "idFermata": 44 }
}
```

**Linea 4: MARCO SIMONE ➔ PONTE MAMMOLO (MB)**
```json
{
  "idLinea": 4,
  "codiceLinea": "GD01",
  "nomeLinea": "MARCO SIMONE - PONTE MAMMOLO (MB)",
  "partenza": { "idFermata": 21 },
  "arrivo": { "idFermata": 1 }
}
```

**Linea 5: FIUMICINO ➔ OSTIA LIDO CENTRO**
```json
{
  "idLinea": 5,
  "codiceLinea": "FM01",
  "nomeLinea": "FIUMICINO - OSTIA LIDO CENTRO",
  "partenza": { "idFermata": 44 },
  "arrivo": { "idFermata": 22 }
}
```

**Linea 6: REBIBBIA (MB) ➔ PONTE MAMMOLO (MB)**
```json
{
  "idLinea": 6,
  "codiceLinea": "RM04",
  "nomeLinea": "REBIBBIA (MB) - PONTE MAMMOLO (MB)",
  "partenza": { "idFermata": 83 },
  "arrivo": { "idFermata": 1 }
}
```

---