package it.urbantrack.server.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.ComuneDTO;
import it.urbantrack.server.service.ComuneService;

@RestController
@RequestMapping("/api/comuni")
public class ComuneController {
	private static final String json = "application/json";

	@Autowired
	private ComuneService comuneService;

	@PostMapping(consumes = json, produces = json)
	@ResponseStatus(HttpStatus.CREATED)
	public ComuneDTO registraComune(@RequestBody ComuneDTO comuneDto) {
		return comuneService.registraComune(comuneDto);
	}

	@GetMapping(path = "/{nomeComune}", produces = json)
	@ResponseStatus(HttpStatus.OK)
	public ComuneDTO cercaComune(@PathVariable String nomeComune) {
		return comuneService.cercaComune(nomeComune);
	}

	@DeleteMapping(path = "/{nomeComune}", produces = json)
	@ResponseStatus(HttpStatus.OK)
	public ComuneDTO eliminaComune(@PathVariable String nomeComune) {
		return comuneService.eliminaComune(nomeComune);
	}
}