package it.urbantrack.server.service;

import java.util.Collection;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Service;

import it.urbantrack.server.domain.StatoServizio;
import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.entity.Deposito;
import it.urbantrack.server.entity.PosizioneBusLogger;
import it.urbantrack.server.exception.ConflictException;
import it.urbantrack.server.repository.AnagraficaBusRepository;
// import it.urbantrack.server.repository.PosizioneBusLoggerRepository;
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
	private AnagraficaBusMapper mapper;

	@Autowired
	private MessageSource messageSource;

	
	// ! Not necessary to call it, because we have the cascade.type all active, it will be done automatically
	//@Autowired
	//private PosizioneBusLoggerRepository repoLogger; 

	@Override
	public AnagraficaBusDTO registraBus(RegistraBusDTO nuovoBus) {
		
		// * Recovering the compose key: comune and deposito need it
		Deposito depositoReale = find.depositoOrThrow(
            nuovoBus.getDepositoAppartenenza().getComune(),
            nuovoBus.getDepositoAppartenenza().getNomeDeposito()
    );
		
		// * New logic to see if the 'targa' is the same to another launch an error conflict
		if (repoBus.existsByTarga(nuovoBus.getTarga()))
			throw new ConflictException(messageSource.getMessage("error.bus.conflict_targa",
					new Object[] { nuovoBus.getTarga() }, Locale.ITALIAN));

		
		AnagraficaBus bus = mapper.toEntity(nuovoBus);
		bus.setDepositoAppartenenza(depositoReale);
		

		// *Here we create the logger of posizione_bus_logger as null, as we create with postman the bus. 
		// ! It WILL BE DONE AUTOMATICALLY as a new creation of a BUS !
		PosizioneBusLogger posizioneIniziale = new PosizioneBusLogger();
		posizioneIniziale.setBus(bus);
		posizioneIniziale.setLatitudine(null);  
		posizioneIniziale.setLongitudine(null);
		posizioneIniziale.setVelocitaMezzo(null);
		posizioneIniziale.setReceived(java.time.LocalDateTime.now());

		// * as default 'FUORI_SERVIZIO'
		posizioneIniziale.setStatoServizio(StatoServizio.FUORI_SERVIZIO); 

	    posizioneIniziale.setBus(bus);
		bus.setPosizioneLogger(posizioneIniziale);

		// * save all, and Hybernate will be do the other stress part :-)
		AnagraficaBus saved = repoBus.save(bus);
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
}
