package it.urbantrack.server.controller;

import it.urbantrack.server.dto.NuovoTurnoRequest;
import it.urbantrack.server.dto.TurnoServizioDTO;
import it.urbantrack.server.entity.TurnoServizio;
import it.urbantrack.server.service.TurnoServizioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/turni")
@CrossOrigin(origins = "*") 
public class TurnoServizioController {

    @Autowired
    private TurnoServizioService turnoServizioService;

    // ? Per mostrare i prossimi bus, dato un idBus
    @GetMapping("/bus/{idBus}/prossimi")
    public ResponseEntity<List<TurnoServizioDTO>> getProssimiTurniBus(@PathVariable Integer idBus) {
        List<TurnoServizioDTO> programmazione = turnoServizioService.getProgrammazioneProssimeOre(idBus);
        return ResponseEntity.ok(programmazione);
    }

    // ? Creazione nuovo turno
    @PostMapping("/salva")
    public ResponseEntity<?> creaNuovoTurno(@RequestBody NuovoTurnoRequest request) {
        try {
            TurnoServizio turnoSalvato = turnoServizioService.salvaTurno(request);
            return ResponseEntity.ok(turnoSalvato);
        } catch (IllegalArgumentException | IllegalStateException e) {
            // Se c'è una sovrapposizione o un errore di validazione, restituisce un errore 400 chiaro
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}