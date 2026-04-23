package it.urbantrack.server.service;

import java.util.Collection;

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
}
