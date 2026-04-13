package it.urbantrack.server.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;
import it.urbantrack.server.exception.*;
import it.urbantrack.server.repository.ComuneRepository;
import it.urbantrack.server.utility.mapper.*;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class ComuneServiceImpl implements ComuneService {
	@Autowired
	private ComuneRepository repoComuni;

	@Autowired
	private ComuneMapper mapperC;

	@Autowired
	private DepositoMapper mapperD;

	private static final String err404_comune = "Non è stato possibile trovare un comune con nome %s";
	private static final String err404_deposito = "Non è stato possibile trovare un deposito chiamato %s del comune %s";
	private static final String err409_comune = "Il comune %s è già presente";
	private static final String err409_deposito = "Il deposito %s del comune %s esiste già";

	private Comune findOrThrow(String nomeComune) {
		return repoComuni.findById(nomeComune).orElseThrow(() -> new NotFoundException(String.format(err404_comune, nomeComune)));
	}

	private Deposito findOrThrow(String nomeComune, String nomeDeposito) {
		Comune comuneDeposito = findOrThrow(nomeComune);
		Deposito entityDeposito = mapperD.toEntity(new DepositoNomeDTO(nomeDeposito), new ComuneNomeDTO(nomeComune));

		if (!comuneDeposito.getDepositi().contains(entityDeposito))
			throw new NotFoundException(String.format(err404_deposito, nomeDeposito, nomeComune));

		return entityDeposito;
	}

	@Override
	public ComuneDTO registraComune(ComuneDTO comuneDaRegistrare) {
		if (repoComuni.existsById(comuneDaRegistrare.getNomeComune()))
			throw new EntityExistsException(String.format(err409_comune, comuneDaRegistrare.getNomeComune()));

		Comune saved = repoComuni.save(mapperC.toEntity(comuneDaRegistrare));

		return mapperC.toDTO(saved);
	}

	@Override
	public ComuneDTO eliminaComune(String nomeComune) {
		Comune trovato = findOrThrow(nomeComune);
		ComuneDTO eliminato = mapperC.toDTO(trovato);

		repoComuni.delete(trovato);

		return eliminato;
	}

	@Override
	public ComuneDTO cercaComune(String nomeComune) {
		return mapperC.toDTO(findOrThrow(nomeComune));
	}

	@Override
	public DepositoDTO registraDeposito(String nomeComune, DepositoNomeDTO nuovoDeposito) {
		Comune comuneDeposito = findOrThrow(nomeComune);
		Deposito entityDeposito = mapperD.toEntity(nuovoDeposito, new ComuneNomeDTO(nomeComune));

		if (comuneDeposito.getDepositi().contains(entityDeposito))
			throw new EntityExistsException(String.format(err409_deposito, nuovoDeposito.getNomeDeposito(), comuneDeposito.getNomeComune()));

		comuneDeposito.getDepositi().add(entityDeposito);
		return mapperD.toDTO(entityDeposito);
	}

	@Override
	public DepositoDTO eliminaDeposito(String nomeComune, String nomeDeposito) {
		Deposito entityDeposito = findOrThrow(nomeComune, nomeDeposito);
		Comune comuneDeposito = findOrThrow(nomeComune);

		comuneDeposito.getDepositi().remove(entityDeposito);
		return mapperD.toDTO(entityDeposito);
	}

	@Override
	public DepositoDTO cercaDeposito(String nomeComune, String nomeDeposito) {
		return mapperD.toDTO(findOrThrow(nomeComune, nomeDeposito));
	}
}
