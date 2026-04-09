package it.urbantrack.server.service;

import it.urbantrack.server.dto.ComuneDTO;

public interface ComuneService {
	public ComuneDTO registraComune(ComuneDTO comuneDaRegistrare);

	public ComuneDTO eliminaComune(String nomeComune);

	public ComuneDTO cercaComune(String nomeComune);
}
