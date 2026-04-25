package it.urbantrack.server.service;

import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;
import it.urbantrack.server.exception.*;
import it.urbantrack.server.repository.ComuneRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.*;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class ComuneServiceImpl implements ComuneService {
	@Autowired
	private EntityFinder find;

	@Autowired
	private MessageSource messageSource;

	@Autowired
	private ComuneRepository repoComuni;

	@Autowired
	private ComuneMapper mapperC;

	@Autowired
	private DepositoMapper mapperD;

	@Override
	public ComuneDTO registraComune(ComuneDTO comuneDaRegistrare) {
		if (repoComuni.existsById(comuneDaRegistrare.getNomeComune()))
			throw new EntityExistsException(messageSource.getMessage("error.comune.conflict",
					new Object[] { comuneDaRegistrare.getNomeComune() }, Locale.ITALIAN));

		Comune saved = repoComuni.save(mapperC.toEntity(comuneDaRegistrare));

		return mapperC.toDTO(saved);
	}

	@Override
	public ComuneDTO eliminaComune(String nomeComune) {
		Comune trovato = find.comuneOrThrow(nomeComune);
		ComuneDTO eliminato = mapperC.toDTO(trovato);

		repoComuni.delete(trovato);

		return eliminato;
	}

	@Override
	public ComuneDTO cercaComune(String nomeComune) {
		return mapperC.toDTO(find.comuneOrThrow(nomeComune));
	}

	@Override
	public DepositoDTO registraDeposito(String nomeComune, DepositoNomeDTO nuovoDeposito) {
		Comune comuneDeposito = find.comuneOrThrow(nomeComune);
		Deposito entityDeposito = mapperD.toEntity(nuovoDeposito, new ComuneNomeDTO(nomeComune)); // TODO rifare

		if (comuneDeposito.getDepositi().contains(entityDeposito))
			throw new EntityExistsException(messageSource.getMessage("error.deposito.conflict",
					new Object[] { nuovoDeposito.getNomeDeposito(), comuneDeposito.getNomeComune() }, Locale.ITALIAN));

		comuneDeposito.getDepositi().add(entityDeposito);
		return mapperD.toDTO(entityDeposito);
	}

	@Override
	public DepositoDTO eliminaDeposito(String nomeComune, String nomeDeposito) {
		Deposito entityDeposito = find.depositoOrThrow(nomeComune, nomeDeposito);
		Comune comuneDeposito = find.comuneOrThrow(nomeComune);

		comuneDeposito.getDepositi().remove(entityDeposito);
		return mapperD.toDTO(entityDeposito);
	}

	@Override
	public DepositoDTO cercaDeposito(String nomeComune, String nomeDeposito) {
		return mapperD.toDTO(find.depositoOrThrow(nomeComune, nomeDeposito));
	}
}
