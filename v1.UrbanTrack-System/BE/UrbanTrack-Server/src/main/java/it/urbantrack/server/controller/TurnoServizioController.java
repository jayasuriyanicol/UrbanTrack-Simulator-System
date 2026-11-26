package it.urbantrack.server.controller;

import it.urbantrack.server.dto.NuovoTurnoRequest;
import it.urbantrack.server.dto.TurnoServizioDTO;
import it.urbantrack.server.entity.TurnoServizio;
import it.urbantrack.server.service.TurnoServizioService;

import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/turni")
@CrossOrigin(origins = "*") 
@RequiredArgsConstructor
public class TurnoServizioController {


    private final TurnoServizioService turnoServizioService;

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
            return ResponseEntity.ok(Map.of(
                    "message", "Turno programmato con successo.",
                    "idTurno", turnoSalvato.getIdTurno()
            ));
        } catch (IllegalArgumentException | IllegalStateException e) {
            HttpStatus status = e instanceof IllegalStateException
                    ? HttpStatus.CONFLICT
                    : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(e.getMessage());
        }
    }

    @DeleteMapping("/cancella")
    public ResponseEntity<?> cancellaTurni(@RequestBody List<Integer> idTurni) {
        try {
            turnoServizioService.cancellaTurni(idTurni);
            return ResponseEntity.ok(Map.of("message", "Turno programmato cancellato."));
        } catch (IllegalArgumentException | IllegalStateException e) {
            HttpStatus status = e instanceof IllegalStateException
                    ? HttpStatus.CONFLICT
                    : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(e.getMessage());
        }
    }

    @PutMapping("/{idTurno}")
    public ResponseEntity<?> modificaTurno(@PathVariable Integer idTurno,
                                           @RequestBody NuovoTurnoRequest request) {
        try {
            TurnoServizio turnoModificato = turnoServizioService.modificaTurno(idTurno, request);
            return ResponseEntity.ok(Map.of(
                    "message", "Turno programmato modificato con successo.",
                    "idTurno", turnoModificato.getIdTurno()
           ));
        } catch (IllegalArgumentException | IllegalStateException e) {
            HttpStatus status = e instanceof IllegalStateException
                    ? HttpStatus.CONFLICT
                    : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(e.getMessage());
        }
    }
}