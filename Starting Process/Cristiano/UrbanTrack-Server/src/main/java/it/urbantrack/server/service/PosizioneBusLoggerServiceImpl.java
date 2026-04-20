package it.urbantrack.server.service;

import java.time.LocalDateTime;
import java.util.Collection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.entity.PosizioneBusLogger;
import it.urbantrack.server.repository.PosizioneBusLoggerRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.PosizioneBusLoggerMapper;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class PosizioneBusLoggerServiceImpl implements PosizioneBusLoggerService {
	@Autowired
	PosizioneBusLoggerRepository repoLogger;

	@Autowired
	PosizioneBusLoggerMapper mapper;

	@Autowired
	EntityFinder find;

	@Override
	public PosizioneBusLoggerDTO aggiornaLogger(Integer idBus, PosizioneBusLoggerDTO nuovaPosizione) {
		PosizioneBusLogger trovata = find.posizioneOrThrow(idBus);

		mapper.update(nuovaPosizione, trovata);

		trovata.setReceived(LocalDateTime.now());

		return mapper.toDTO(trovata);
	}

	@Override
	public PosizioneBusLoggerDTO aggiornaPosizione(Integer idBus, Double latitudine, Double longitudine) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public PosizioneBusLoggerDTO cercaPosizioneAttuale(Integer idBus) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public Collection<PosizioneBusLoggerDTO> cercaTutteLePosizioni() {
		// TODO Auto-generated method stub
		return null;
	}
}
