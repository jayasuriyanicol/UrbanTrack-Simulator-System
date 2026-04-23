package it.urbantrack.server.service;

import java.util.Collection;

import it.urbantrack.server.dto.FermataDTO;
import it.urbantrack.server.dto.RegistraFermataDTO;

public interface FermataService {
	public FermataDTO registraFermata(RegistraFermataDTO fermataDaRegistrare);

	public FermataDTO eliminaFermata(String nomeComune, Integer idFermata);

	public FermataDTO cercaFermata(String nomeComune, Integer idFermata);

	public Collection<FermataDTO> tutteLeFermate();

	public Collection<FermataDTO> tutteLeFermateDelComune(String nomeComune);
}
