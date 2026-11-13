package it.urbantrack.server.controller;


import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.dto.PosizioneDTO;
import it.urbantrack.server.service.PosizioneBusLoggerService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@RestController
@RequestMapping("/api/bus/{idBus}/posizione")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor 
public class PosizioneBusLoggerController {

	private static final String json = "application/json";

	final PosizioneBusLoggerService posizioneService;
	@Value("${simulator.secret}")
	private String simulatorSecret;

	private void autorizzaSimulatore(String secret) {
		if (secret == null || simulatorSecret == null || !MessageDigest.isEqual(
				secret.getBytes(StandardCharsets.UTF_8), simulatorSecret.getBytes(StandardCharsets.UTF_8))) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Secret simulatore non valido.");
		}
	}

	@PutMapping(consumes = json, produces = json)
	public PosizioneBusLoggerDTO aggiornaLogger(@PathVariable Integer idBus,
			@RequestHeader(value = "X-Simulator-Secret", required = false) String secret,
			@RequestBody PosizioneBusLoggerDTO nuovoLogger) {
		autorizzaSimulatore(secret);
		return posizioneService.aggiornaLogger(idBus, nuovoLogger);
	}

	@PatchMapping(produces = json)
	public PosizioneBusLoggerDTO aggiornaPosizione(@PathVariable Integer idBus,
			@RequestHeader(value = "X-Simulator-Secret", required = false) String secret,
			@RequestBody PosizioneDTO nuovaPosizione) {
		autorizzaSimulatore(secret);
		return posizioneService.aggiornaPosizione(idBus, nuovaPosizione);
	}

	@GetMapping(produces = json)
	public PosizioneBusLoggerDTO cercaPosizione(@PathVariable Integer idBus) {
		return posizioneService.cercaPosizioneAttuale(idBus);
	}
}