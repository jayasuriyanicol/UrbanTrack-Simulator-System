package it.urbantrack.server.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.FermataDTO;
import it.urbantrack.server.dto.RegistraFermataDTO;
import it.urbantrack.server.service.FermataService;

@RestController
@RequestMapping(path = "/api/fermate")
public class FermataController {
	private static final String json = "application/json";

	@Autowired
	private FermataService fermataService;

	@PostMapping(consumes = json, produces = json)
	@ResponseStatus(HttpStatus.CREATED)
	public FermataDTO registraFermata(@RequestBody RegistraFermataDTO nuovaFermata) {
		return fermataService.registraFermata(nuovaFermata);
	}
}