package it.urbantrack.server.controller;

import it.urbantrack.server.dto.NuovoTurnoRequest;
import it.urbantrack.server.dto.TurnoServizioDTO;
import it.urbantrack.server.entity.TurnoServizio;
import it.urbantrack.server.service.TurnoServizioService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import lombok.RequiredArgsConstructor;

import java.util.List;

@RestController
@RequestMapping("/api/turni")
@CrossOrigin(origins = "*") 
@RequiredArgsConstructor
public class TurnoServizioController {


    private TurnoServizioService turnoServizioService;

    // ?SHOULD: Get the next scheduled shifts for a specific bus
    @GetMapping("/bus/{idBus}/prossimi")
    public ResponseEntity<List<TurnoServizioDTO>> getProssimiTurniBus(@PathVariable Integer idBus) {
        List<TurnoServizioDTO> programmazione = turnoServizioService.getProgrammazioneProssimeOre(idBus);
        return ResponseEntity.ok(programmazione);
    }

    // ?SHOULD: Create a new shift for a specific bus, ensuring no overlaps with existing shifts
    @PostMapping("/salva")
    public ResponseEntity<?> creaNuovoTurno(@RequestBody NuovoTurnoRequest request) {
        try {
            TurnoServizio turnoSalvato = turnoServizioService.salvaTurno(request);
            return ResponseEntity.ok(turnoSalvato);
        } catch (IllegalArgumentException | IllegalStateException e) {
            
            // *Return a bad request response with the error message
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}