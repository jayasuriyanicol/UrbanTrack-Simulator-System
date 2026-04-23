package it.urbantrack.server.service;

import java.util.Collection;

import it.urbantrack.server.dto.MonitoraggioBusDTO;
import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.dto.PosizioneDTO;

public interface PosizioneBusLoggerService {
	public PosizioneBusLoggerDTO aggiornaLogger(Integer idBus, PosizioneBusLoggerDTO nuovaPosizione);

	public PosizioneBusLoggerDTO aggiornaPosizione(Integer idBus, PosizioneDTO nuovaPosizione);

	public PosizioneBusLoggerDTO cercaPosizioneAttuale(Integer idBus);

	public Collection<MonitoraggioBusDTO> cercaTutteLePosizioni();
}
