package it.urbantrack.server.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.service.PosizioneBusLoggerService;

@RestController
@RequestMapping("/api/bus")
public class PosizioneBusLoggerController {
	private static final String json = "application/json";

	@Autowired
	PosizioneBusLoggerService posizioneService;

	@PutMapping(path = "{idBus}/posizione", consumes = json, produces = json)
	public PosizioneBusLoggerDTO aggiornaPosizione(@PathVariable Integer idBus, @RequestBody PosizioneBusLoggerDTO nuovaPosizione) {
		return posizioneService.aggiornaLogger(idBus, nuovaPosizione);
	}
}