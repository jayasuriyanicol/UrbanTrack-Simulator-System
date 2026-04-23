package it.urbantrack.server.controller;

import java.util.Collection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.MonitoraggioBusDTO;
import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.dto.PosizioneDTO;
import it.urbantrack.server.service.PosizioneBusLoggerService;

@RestController
@RequestMapping("/api/bus")
public class PosizioneBusLoggerController {
	private static final String json = "application/json";

	@Autowired
	PosizioneBusLoggerService posizioneService;

	@PutMapping(path = "{idBus}/posizione", consumes = json, produces = json)
	public PosizioneBusLoggerDTO aggiornaLogger(@PathVariable Integer idBus, @RequestBody PosizioneBusLoggerDTO nuovoLogger) {
		return posizioneService.aggiornaLogger(idBus, nuovoLogger);
	}

	@PatchMapping(path = "{idBus}/posizione", produces = json)
	public PosizioneBusLoggerDTO aggiornaPosizione(@PathVariable Integer idBus, @RequestBody PosizioneDTO nuovaPosizione) {
		return posizioneService.aggiornaPosizione(idBus, nuovaPosizione);
	}

	@GetMapping(path = "{idBus}/posizione", produces = json)
	public PosizioneBusLoggerDTO cercaPosizione(@PathVariable Integer idBus) {
		return posizioneService.cercaPosizioneAttuale(idBus);
	}

	@GetMapping(path = "/posizioni", produces = json)
	public Collection<MonitoraggioBusDTO> cercaTutteLePosizioni() {
		return posizioneService.cercaTutteLePosizioni();
	}
}