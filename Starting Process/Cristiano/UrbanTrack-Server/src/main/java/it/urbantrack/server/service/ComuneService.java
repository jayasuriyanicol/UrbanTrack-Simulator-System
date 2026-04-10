package it.urbantrack.server.service;

import it.urbantrack.server.dto.ComuneDTO;
import it.urbantrack.server.dto.DepositoDTO;

public interface ComuneService {
	public ComuneDTO registraComune(ComuneDTO comuneDaRegistrare);

	public ComuneDTO eliminaComune(String nomeComune);

	public ComuneDTO cercaComune(String nomeComune);

	public DepositoDTO registraDeposito(DepositoDTO nuovoDeposito);

	public DepositoDTO eliminaDeposito(String nomeComune, String nomeDeposito);

	public DepositoDTO cercaDeposito(String nomeComune, String nomeDeposito);
}
