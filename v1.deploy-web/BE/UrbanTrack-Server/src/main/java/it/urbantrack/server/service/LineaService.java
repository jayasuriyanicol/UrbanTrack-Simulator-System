package it.urbantrack.server.service;

import java.util.Collection;
import java.util.List;

import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.LineaDTO;
import it.urbantrack.server.dto.RegistraLineaDTO;
import jakarta.transaction.Transactional;

@Service
@Transactional
public interface LineaService {
	public LineaDTO registraLinea(RegistraLineaDTO nuovaLinea);

	public LineaDTO eliminaLinea(Integer idLinea);

	public LineaDTO cercaLinea(Integer idLinea);

	Collection<LineaDTO> tutteLeLinee();

	public LineaDTO aggiungiFermataAllaFine(Integer idLinea, Integer idFermataDaAggiungere);

	public  LineaDTO cambiaPercorsoFermate(Integer idLinea, List<Integer> idFermate);
}
