package it.urbantrack.server.service;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Service;

import it.urbantrack.server.domain.Latitudine;
import it.urbantrack.server.domain.Longitudine;
import it.urbantrack.server.domain.RealGEZ;
import it.urbantrack.server.domain.StatoServizio;
import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.entity.PosizioneBusLogger;
import it.urbantrack.server.exception.ConflictException;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.repository.PosizioneBusLoggerRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.AnagraficaBusMapper;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class AnagraficaBusServiceImpl implements AnagraficaBusService {
	@Autowired
	private EntityFinder find;

	@Autowired
	private AnagraficaBusRepository repoBus;

	@Autowired
	private PosizioneBusLoggerRepository repoLogger;

	@Autowired
	private AnagraficaBusMapper mapper;

	@Autowired
	private MessageSource messageSource;

	@Override
	public AnagraficaBusDTO registraBus(RegistraBusDTO nuovoBus) {
		find.depositoOrThrow(nuovoBus.getDepositoAppartenenza().getComune().getNomeComune(),
				nuovoBus.getDepositoAppartenenza().getNomeDeposito());

		if (repoBus.existsByTarga(nuovoBus.getTarga()))
			throw new ConflictException(messageSource.getMessage("error.bus.conflict_targa",
					new Object[] { nuovoBus.getTarga() }, Locale.ITALIAN));

		AnagraficaBus saved = repoBus.save(mapper.toEntity(nuovoBus));

		PosizioneBusLogger posizioneIniziale = new PosizioneBusLogger();
		posizioneIniziale.setBus(saved);
		posizioneIniziale.setLatitudine(new Latitudine(0.0));
		posizioneIniziale.setVelocitaMezzo(new RealGEZ(0.0));
		posizioneIniziale.setStato(StatoServizio.FUORI_SERVIZIO);
		posizioneIniziale.setLongitudine(new Longitudine(0.0));
		posizioneIniziale.setReceived(LocalDateTime.now());

		repoLogger.save(posizioneIniziale);

		return mapper.toDTO(saved);
	}

	@Override
	public DettagliBusDTO cercaBus(Integer idBus) {
		return mapper.toDettagliDTO(
				find.busOrThrow(idBus),
				find.posizioneOrThrow(idBus)
			);
	}

	@Override
	public Collection<AnagraficaBusDTO> cercaBusDelDeposito(String nomeDeposito) {
		if (nomeDeposito == null)
			return mapper.toDTO(repoBus.findAll());
		return mapper.toDTO(repoBus.findAll().stream()
				.filter(((bus) -> bus.getDepositoAppartenenza().getNomeDeposito().equals(nomeDeposito))).toList());
	}

	@Override
	public AnagraficaBusDTO eliminaBus(Integer idBus) {
		AnagraficaBusDTO deleted = mapper.toDTO(find.busOrThrow(idBus));

		repoBus.deleteById(idBus);
		return deleted;
	}
}
