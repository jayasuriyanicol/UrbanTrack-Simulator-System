package it.urbantrack.server.controller;

import java.util.Collection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.service.AnagraficaBusService;

@RestController
@RequestMapping("/api/bus")
@CrossOrigin(origins = "*")
public class AnagraficaBusController {
	private static final String json = "application/json";

	@Autowired
	private AnagraficaBusService busService;

	@PostMapping(consumes = json, produces = json)
	@ResponseStatus(HttpStatus.CREATED)
	public AnagraficaBusDTO registraBus(@RequestBody RegistraBusDTO nuovoBus) {
		return busService.registraBus(nuovoBus);
	}

	@GetMapping(path = "/{idBus}", produces = json)
	public DettagliBusDTO cercaBus(@PathVariable Integer idBus) {
		return busService.cercaBus(idBus);
	}

	@GetMapping(produces = json)
    public Collection<DettagliBusDTO> cercaBusDelDeposito(@RequestParam(required = false) String nomeDeposito) {
        return busService.cercaBusDelDeposito(nomeDeposito);
    }

    @DeleteMapping(path = "/{idBus}", produces = json)
    public AnagraficaBusDTO eliminaBus(@PathVariable Integer idBus) {
        return busService.eliminaBus(idBus);
    }

    @GetMapping(path = "/posizioni", produces = json)
	public Collection<MonitoraggioBusDTO> cercaTutteLePosizioni() {
		return busService.cercaTutteLePosizioni();
	}

	@GetMapping(path="/{idBus}/dettagli", produces = json)
    public ResponseEntity<DettagliBusCompletiDTO> cercaDettagliServizioBus(@PathVariable Integer idBus) {
        // Richiama il nuovo metodo del Service che unisce Anagrafica + Logger + Turni
        DettagliBusCompletiDTO dettagli = busService.cercaDettagliAvanzatiBus(idBus);
        return ResponseEntity.ok(dettagli);
    }
}
