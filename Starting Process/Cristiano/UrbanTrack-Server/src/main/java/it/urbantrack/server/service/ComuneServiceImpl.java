package it.urbantrack.server.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;
import it.urbantrack.server.exception.*;
import it.urbantrack.server.repository.ComuneRepository;
import it.urbantrack.server.utility.mapper.ComuneMapper;
import it.urbantrack.server.utility.mapper.DepositoMapper;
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

	private static final String err404 = "Non è stato possibile trovare un comune con nome %s";
	private static final String err409_comune = "Il comune %s è già presente";
	private static final String err409_deposito = "Il deposito %s del comune %s esiste già";

	private Comune findOrThrow(String nomeComune) {
		return repoComuni.findById(nomeComune).orElseThrow(() -> new NotFoundException(String.format(err404, nomeComune)));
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
	public DepositoDTO registraDeposito(DepositoDTO nuovoDeposito) {
		Comune comuneDeposito = findOrThrow(nuovoDeposito.getComune().getNomeComune());
		Deposito entityDeposito = mapperD.toEntity(nuovoDeposito);

		if (comuneDeposito.getDepositi().contains(entityDeposito))
			throw new EntityExistsException(String.format(err409_deposito, nuovoDeposito.getNomeDeposito(), comuneDeposito.getNomeComune()));

		comuneDeposito.getDepositi().add(entityDeposito);
		return nuovoDeposito;
	}

	@Override
	public DepositoDTO eliminaDeposito(String nomeComune, String nomeDeposito) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public DepositoDTO cercaDeposito(String nomeComune, String nomeDeposito) {
		// TODO Auto-generated method stub
		return null;
	}
}
