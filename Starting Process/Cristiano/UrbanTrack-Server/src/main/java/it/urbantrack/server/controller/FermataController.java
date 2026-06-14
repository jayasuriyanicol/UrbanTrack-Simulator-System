package it.urbantrack.server.controller;

import java.util.Collection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import it.urbantrack.server.dto.FermataDTO;
import it.urbantrack.server.dto.RegistraFermataDTO;
import it.urbantrack.server.service.FermataService;

@RestController
@RequestMapping(path = "/api/fermate")
@CrossOrigin(origins = "*")
public class FermataController {
	private static final String json = "application/json";

	@Autowired
	private FermataService fermataService;

	@PostMapping(consumes = json, produces = json)
	@ResponseStatus(HttpStatus.CREATED)
	public FermataDTO registraFermata(@RequestBody RegistraFermataDTO nuovaFermata) {
		return fermataService.registraFermata(nuovaFermata);
	}

	@DeleteMapping(path = "/{idFermata}", produces = json)
    public FermataDTO eliminaFermata(@PathVariable Integer idFermata) {
        return fermataService.eliminaFermata(idFermata);
    }

	@GetMapping(produces = json)
	public Collection<FermataDTO> getFermate(@RequestParam(required = false) String comune) {
		if (comune != null)
			return fermataService.tutteLeFermateDelComune(comune);

		return fermataService.tutteLeFermate();
	}

	@GetMapping(path = "/{idFermata}", produces = json)
	public FermataDTO cercaFermata(@PathVariable Integer idFermata) {
		return fermataService.cercaFermata(idFermata);
	}
}