package it.urbantrack.server.service;

import java.time.LocalDateTime;
import java.util.Collection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.MonitoraggioBusDTO;
import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.dto.PosizioneDTO;
import it.urbantrack.server.entity.PosizioneBusLogger;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.repository.PosizioneBusLoggerRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.AnagraficaBusMapper;
import it.urbantrack.server.utility.mapper.PosizioneBusLoggerMapper;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class PosizioneBusLoggerServiceImpl implements PosizioneBusLoggerService {
	@Autowired
	PosizioneBusLoggerRepository repoLogger;

	@Autowired
	AnagraficaBusRepository repoBus;

	@Autowired
	PosizioneBusLoggerMapper mapperL;

	@Autowired
	AnagraficaBusMapper mapperB;

	@Autowired
	EntityFinder find;

	@Override
	public PosizioneBusLoggerDTO aggiornaLogger(Integer idBus, PosizioneBusLoggerDTO nuovaPosizione) {
		PosizioneBusLogger trovata = find.posizioneOrThrow(idBus);

		mapperL.update(nuovaPosizione, trovata);

		trovata.setReceived(LocalDateTime.now());

		return mapperL.toDTO(trovata);
	}

	@Override
	public PosizioneBusLoggerDTO aggiornaPosizione(Integer idBus, PosizioneDTO nuovaPosizione) {
		PosizioneBusLogger trovata = find.posizioneOrThrow(idBus);

		trovata.setLatitudine(nuovaPosizione.getLatitudine());
		trovata.setLongitudine(nuovaPosizione.getLongitudine());

		return mapperL.toDTO(trovata);
	}

	@Override
	public PosizioneBusLoggerDTO cercaPosizioneAttuale(Integer idBus) {
		return mapperL.toDTO(find.posizioneOrThrow(idBus));
	}

	@Override
	public Collection<MonitoraggioBusDTO> cercaTutteLePosizioni() {
		return mapperB.toMonitoraggioDTO(repoBus.findAll());
	}
}
