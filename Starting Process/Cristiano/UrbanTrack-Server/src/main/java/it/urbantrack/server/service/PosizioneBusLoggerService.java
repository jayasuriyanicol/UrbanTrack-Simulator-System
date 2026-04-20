package it.urbantrack.server.service;

import java.util.Collection;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;

public interface PosizioneBusLoggerService {
	public PosizioneBusLoggerDTO aggiornaLogger(Integer idBus, PosizioneBusLoggerDTO nuovaPosizione);

	public PosizioneBusLoggerDTO aggiornaPosizione(Integer idBus, Double latitudine, Double longitudine);

	public PosizioneBusLoggerDTO cercaPosizioneAttuale(Integer idBus);

	public Collection<PosizioneBusLoggerDTO> cercaTutteLePosizioni();
}
