package it.urbantrack.server.service;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.dto.PosizioneDTO;
import java.time.LocalDateTime;

public interface PosizioneBusLoggerService {
	public PosizioneBusLoggerDTO aggiornaLogger(Integer idBus, PosizioneBusLoggerDTO nuovaPosizione);

	public PosizioneBusLoggerDTO aggiornaPosizione(Integer idBus, PosizioneDTO nuovaPosizione);

	public PosizioneBusLoggerDTO cercaPosizioneAttuale(Integer idBus);

	public int impostaFuoriServizioDopoCapolinea(LocalDateTime limite);

	public int azzeraVelocitaDopoCapolinea(LocalDateTime limite);
}
