package it.urbantrack.server.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.service.ComuneService;

@RestController
@RequestMapping(path = "/api/comuni/{nomeComune}/depositi")
public class DepositoController {
	private static final String json = "application/json";

	@Autowired
	private ComuneService comuneService;

	@PostMapping(consumes = json, produces = json)
	@ResponseStatus(HttpStatus.CREATED)
	public DepositoDTO registraDeposito(@PathVariable String nomeComune, @RequestBody DepositoDTO nuovoDeposito) { // TODO nomeComune non servirebbe -> cambiare path
		return comuneService.registraDeposito(nuovoDeposito);
	}

	@DeleteMapping(path = "/{nomeDeposito}", produces = json)
	public DepositoDTO eliminaDeposito(@PathVariable String nomeComune, @PathVariable String nomeDeposito) {
		return comuneService.eliminaDeposito(nomeComune, nomeDeposito);
	}

	@GetMapping(path = "/{nomeDeposito}", produces = json)
	public DepositoDTO cercaDeposito(@PathVariable String nomeComune, @PathVariable String nomeDeposito) {
		return comuneService.cercaDeposito(nomeComune, nomeDeposito);
	}
}
