package it.urbantrack.server.utility;

import java.util.Locale;


import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import it.urbantrack.server.entity.*;
import it.urbantrack.server.exception.NotFoundException;
import it.urbantrack.server.repository.*;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class EntityFinder {
	
	private final MessageSource messageSource;

	
	private final AnagraficaBusRepository repoBus;

	
	private final ComuneRepository repoComuni;


	private final PosizioneBusLoggerRepository repoLogger;

	
	private final FermataRepository repoFermata;

	
	private final LineaRepository repoLinea;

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

		return comuneDeposito.getDepositi().stream().filter(dep -> dep.getNomeDeposito().equals(nomeDeposito))
				.findFirst()
				.orElseThrow(() -> new NotFoundException(messageSource.getMessage("error.deposito.not_found",
						new Object[] { nomeDeposito, nomeComune }, Locale.ITALIAN)));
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
