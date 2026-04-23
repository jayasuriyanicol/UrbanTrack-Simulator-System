package it.urbantrack.server.controller;

import java.util.Collection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.LineaDTO;
import it.urbantrack.server.dto.RegistraLineaDTO;
import it.urbantrack.server.service.LineaService;

@RestController
@RequestMapping(path = "/api/linee")
public class LineaController {
	private static final String json = "application/json";

	@Autowired
	private LineaService lineaService;

	@PostMapping(consumes = json, produces = json)
	@ResponseStatus(HttpStatus.CREATED)
	public LineaDTO registraLinea(@RequestBody RegistraLineaDTO nuovaLinea) {
		return lineaService.registraLinea(nuovaLinea);
	}

	@DeleteMapping(path = "/{idLinea}", produces = json)
	public LineaDTO eliminaLinea(@PathVariable Integer idLinea) {
		return lineaService.eliminaLinea(idLinea);
	}

	@GetMapping(path = "/{idLinea}", produces = json)
	public LineaDTO cercaLinea(@PathVariable Integer idLinea) {
		return lineaService.cercaLinea(idLinea);
	}

	@GetMapping(produces = json)
	public Collection<LineaDTO> tutteLeLinee() {
		return lineaService.tutteLeLinee();
	}
}
