package it.urbantrack.server.service;

import it.urbantrack.server.dto.*;

public interface ComuneService {
	public ComuneDTO registraComune(ComuneDTO comuneDaRegistrare);

	public ComuneDTO eliminaComune(String nomeComune);

	public ComuneDTO cercaComune(String nomeComune);

	public DepositoDTO registraDeposito(String nomeComune, DepositoNomeDTO nuovoDeposito);

	public DepositoDTO eliminaDeposito(String nomeComune, String nomeDeposito);

	public DepositoDTO cercaDeposito(String nomeComune, String nomeDeposito);
}
