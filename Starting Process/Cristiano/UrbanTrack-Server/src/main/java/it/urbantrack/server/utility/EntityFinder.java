package it.urbantrack.server.utility;

import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import it.urbantrack.server.dto.ComuneNomeDTO;
import it.urbantrack.server.dto.DepositoNomeDTO;
import it.urbantrack.server.entity.*;
import it.urbantrack.server.exception.NotFoundException;
import it.urbantrack.server.repository.*;
import it.urbantrack.server.utility.mapper.*;

@Component
public class EntityFinder {
	@Autowired
	private MessageSource messageSource;

	@Autowired
	private AnagraficaBusRepository repoBus;

	@Autowired
	private ComuneRepository repoComuni;

	@Autowired
	private PosizioneBusLoggerRepository repoLogger;

	@Autowired
	private FermataRepository repoFermata;

	@Autowired
	private LineaRepository repoLinea;

	@Autowired
	private DepositoMapper mapperD;

	public AnagraficaBus busOrThrow(Integer idBus) {
		return repoBus.findById(idBus).orElseThrow(() -> new NotFoundException(
				messageSource.getMessage("error.bus.not_found", new Object[] { idBus }, Locale.ITALIAN)));
	}

	public Comune comuneOrThrow(String nomeComune) {
		return repoComuni.findById(nomeComune).orElseThrow(() -> new NotFoundException(
				messageSource.getMessage("error.comune.not_found", new Object[] { nomeComune }, Locale.ITALIAN)));
	}

	public Deposito depositoOrThrow(String nomeComune, String nomeDeposito) {
		Comune comuneDeposito = comuneOrThrow(nomeComune);
		Deposito entityDeposito = mapperD.toEntity(new DepositoNomeDTO(nomeDeposito), new ComuneNomeDTO(nomeComune));

		if (!comuneDeposito.getDepositi().contains(entityDeposito))
			throw new NotFoundException(messageSource.getMessage("error.deposito.not_found", new Object[] { nomeDeposito, nomeComune }, Locale.ITALIAN));

		return entityDeposito;
	}

	public PosizioneBusLogger posizioneOrThrow(Integer idBus) {
		busOrThrow(idBus);

		return repoLogger.findByBus_IdBus(idBus).orElseThrow(() -> new NotFoundException(
				messageSource.getMessage("error.posizione.not_found", new Object[] { idBus }, Locale.ITALIAN)));
	}

	public Fermata fermataOrThrow(Integer idFermata) {
		return repoFermata.findById(idFermata).orElseThrow(() -> new NotFoundException(
				messageSource.getMessage("error.fermata.not_found", new Object[] { idFermata }, Locale.ITALIAN)));
	}

	public Linea lineaOrThrow(Integer idLinea) {
		return repoLinea.findById(idLinea).orElseThrow(() -> new NotFoundException(
				messageSource.getMessage("error.linea.not_found", new Object[] { idLinea }, Locale.ITALIAN)));
	}
}
