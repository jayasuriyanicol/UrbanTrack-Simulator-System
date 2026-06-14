package it.urbantrack.server.service;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.entity.Deposito;
import it.urbantrack.server.entity.PosizioneBusLogger;
import it.urbantrack.server.exception.ConflictException;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.repository.TurnoServizioRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.entity.TurnoServizio;
import it.urbantrack.server.utility.mapper.AnagraficaBusMapper;
import jakarta.transaction.Transactional;


@Service
@Transactional
public class AnagraficaBusServiceImpl implements AnagraficaBusService {

	@Autowired
	private TurnoServizioRepository repoTurni;

	@Autowired
	private EntityFinder find;

	@Autowired
	private AnagraficaBusRepository repoBus;

	@Autowired
	private AnagraficaBusMapper mapper;

	@Autowired
	private MessageSource messageSource;

	@Override
	public AnagraficaBusDTO registraBus(RegistraBusDTO nuovoBus) {
		Deposito depositoBus = find.depositoOrThrow(nuovoBus.getDepositoAppartenenza().getComune(),
				nuovoBus.getDepositoAppartenenza().getNomeDeposito());

		if (repoBus.existsByTarga(nuovoBus.getTarga()))
			throw new ConflictException(messageSource.getMessage("error.bus.conflict_targa",
					new Object[] { nuovoBus.getTarga() }, Locale.ITALIAN));

		AnagraficaBus toSave = mapper.toEntity(nuovoBus);
		toSave.setDepositoAppartenenza(depositoBus);

		AnagraficaBus saved = repoBus.save(toSave);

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
	public Collection<DettagliBusDTO> cercaBusDelDeposito(String nomeDeposito) {
		if (nomeDeposito == null)
			return mapper.toDettagliDTO(repoBus.findAll());
		return mapper.toDettagliDTO(repoBus.findAll().stream()
				.filter(((bus) -> bus.getDepositoAppartenenza().getNomeDeposito().equals(nomeDeposito))).toList());
	}

	@Override
	public AnagraficaBusDTO eliminaBus(Integer idBus) {
		AnagraficaBusDTO deleted = mapper.toDTO(find.busOrThrow(idBus));

		repoBus.deleteById(idBus);
		return deleted;
	}

	@Override
	public Collection<MonitoraggioBusDTO> cercaTutteLePosizioni() {
		return mapper.toMonitoraggioDTO(repoBus.findAll());
	}

	
 
	@Override
	public DettagliBusCompletiDTO cercaDettagliAvanzatiBus(Integer idBus) {
		
		AnagraficaBus bus = find.busOrThrow(idBus);
		
		
		LocalDateTime oraAttuale = LocalDateTime.now();
		LocalDateTime oraLimite = oraAttuale.plusHours(3);
		
		// TODO : Ancora da implementare la logica per prendere i turni futuri, al momento restituisce solo quelli attivi
		List<TurnoServizio> turniFuturi = repoTurni.findProgrammazioneProssimeOre(idBus, oraAttuale, oraLimite);
		
		
		return mapper.toDettagliCompletiDTO(bus, turniFuturi);
	}


}
