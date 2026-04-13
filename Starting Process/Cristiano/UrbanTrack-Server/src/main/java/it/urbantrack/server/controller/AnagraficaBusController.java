package it.urbantrack.server.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.service.AnagraficaBusService;

@RestController
@RequestMapping("/api/bus")
public class AnagraficaBusController {
	private static final String json = "application/json";

	@Autowired
	private AnagraficaBusService busService;

	@PostMapping(consumes = json, produces = json)
	public AnagraficaBusDTO registraBus(@RequestBody RegistraBusDTO nuovoBus) {
		return busService.registraBus(nuovoBus);
	}
}
