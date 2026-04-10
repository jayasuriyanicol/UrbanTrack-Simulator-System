package it.urbantrack.server.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.service.ComuneService;

@RestController
@RequestMapping(path = "/api/comuni/{nomeComune}")
public class DepositoController {
	private static final String json = "application/json";

	@Autowired
	private ComuneService comuneService;

	@PostMapping(consumes = json, produces = json)
	@ResponseStatus(HttpStatus.CREATED)
	public DepositoDTO registraDeposito(@PathVariable String nomeComune, @RequestBody DepositoNomeDTO nuovoDeposito) {
		return comuneService.registraDeposito(nomeComune, nuovoDeposito);
	}
}
