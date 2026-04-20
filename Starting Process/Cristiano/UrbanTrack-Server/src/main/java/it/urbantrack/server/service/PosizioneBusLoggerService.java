package it.urbantrack.server.service;

import java.util.Collection;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;

public interface PosizioneBusLoggerService {
	public PosizioneBusLoggerDTO aggiornaPosizione(Integer idBus, PosizioneBusLoggerDTO nuovaPosizione);

	public PosizioneBusLoggerDTO cercaPosizioneAttuale(Integer idBus);

	public Collection<PosizioneBusLoggerDTO> cercaTutteLePosizioni();
}
