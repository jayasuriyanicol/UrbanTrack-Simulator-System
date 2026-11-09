package it.urbantrack.server.service;


import java.time.LocalDateTime;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.dto.PosizioneDTO;
import it.urbantrack.server.entity.Linea;
import it.urbantrack.server.entity.PosizioneBusLogger;

import it.urbantrack.server.repository.LineaRepository;
import it.urbantrack.server.repository.PosizioneBusLoggerRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.PosizioneBusLoggerMapper;
import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor 
public class PosizioneBusLoggerServiceImpl implements PosizioneBusLoggerService {

	// * communication injection via WebSocket(Publisher/Subscriber), here the SimpMessagingTemplate rapresent the effective phase of trasmission
	
	final SimpMessagingTemplate socket;		

	// * communication injection via DB
	final PosizioneBusLoggerRepository repoLogger;

	final LineaRepository lineaRepository;

	final AnagraficaBusService busService;

	
	final PosizioneBusLoggerMapper mapper;


	final EntityFinder find;

	@Override
	public PosizioneBusLoggerDTO aggiornaLogger(Integer idBus, PosizioneBusLoggerDTO nuovaPosizione) {
		
		PosizioneBusLogger trovata = find.posizioneOrThrow(idBus);

		mapper.update(nuovaPosizione, trovata);
		if (nuovaPosizione.getIdLineaAttiva() != null) {
			Linea lineaAttiva = lineaRepository.findById(nuovaPosizione.getIdLineaAttiva())
					.orElseThrow(() -> new IllegalArgumentException(
							"Linea attiva non trovata: " + nuovaPosizione.getIdLineaAttiva()));
			trovata.setLineaAttiva(lineaAttiva);
		}

		trovata.setReceived(LocalDateTime.now());

		PosizioneBusLoggerDTO dati = mapper.toDTO(trovata);

		socket.convertAndSend("/info/bus/posizione", dati);

		repoLogger.flush();

		socket.convertAndSend("/info/bus/dettagli", busService.cercaBus(idBus));

		return dati;
	}

	@Override
	public PosizioneBusLoggerDTO aggiornaPosizione(Integer idBus, PosizioneDTO nuovaPosizione) {
		
		// * DB association logic
		PosizioneBusLogger trovata = find.posizioneOrThrow(idBus);

		trovata.setLatitudine(nuovaPosizione.getLatitudine());
		trovata.setLongitudine(nuovaPosizione.getLongitudine());
		trovata.setReceived(LocalDateTime.now());

		// * WebSocket association logic 


		// ? Creation of the DTO we go to send to the frontend

		PosizioneBusLoggerDTO dati = mapper.toDTO(trovata);

		socket.convertAndSend("/info/bus/posizione", dati);

		repoLogger.flush();

		socket.convertAndSend("/info/bus/dettagli", busService.cercaBus(idBus));

		return dati;
	}

	@Override
	public PosizioneBusLoggerDTO cercaPosizioneAttuale(Integer idBus) {
		return mapper.toDTO(find.posizioneOrThrow(idBus));
	}
}