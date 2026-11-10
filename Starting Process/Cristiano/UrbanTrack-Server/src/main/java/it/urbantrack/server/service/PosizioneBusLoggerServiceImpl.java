package it.urbantrack.server.service;


import java.time.LocalDateTime;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.dto.PosizioneDTO;
import it.urbantrack.server.domain.RealGEZ;
import it.urbantrack.server.domain.StatoServizio;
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

		LocalDateTime oraAggiornamento = LocalDateTime.now();
		if (nuovaPosizione.getStatoServizio() == StatoServizio.CAPOLINEA
				&& trovata.getStatoServizio() != StatoServizio.CAPOLINEA) {
			trovata.setOraCapolinea(oraAggiornamento);
		} else if (nuovaPosizione.getStatoServizio() != null
				&& nuovaPosizione.getStatoServizio() != StatoServizio.CAPOLINEA) {
			trovata.setOraCapolinea(null);
		}
		mapper.update(nuovaPosizione, trovata);
		if (nuovaPosizione.getIdLineaAttiva() != null) {
			Linea lineaAttiva = lineaRepository.findById(nuovaPosizione.getIdLineaAttiva())
					.orElseThrow(() -> new IllegalArgumentException(
							"Linea attiva non trovata: " + nuovaPosizione.getIdLineaAttiva()));
			trovata.setLineaAttiva(lineaAttiva);
		}

		trovata.setReceived(oraAggiornamento);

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

	@Override
	public int azzeraVelocitaDopoCapolinea(LocalDateTime limite) {
		var capolineaSenzaOra = repoLogger.findByStatoServizioAndOraCapolineaIsNull(StatoServizio.CAPOLINEA);
		capolineaSenzaOra.forEach(posizione -> posizione.setOraCapolinea(
				posizione.getReceived() != null ? posizione.getReceived() : LocalDateTime.now()
		));
		repoLogger.flush();

		var daFermare = repoLogger.findByStatoServizioScaduto(StatoServizio.CAPOLINEA, limite);
		var aggiornate = daFermare.stream()
				.filter(posizione -> posizione.getVelocitaMezzo() == null
						|| posizione.getVelocitaMezzo().value() > 0)
				.toList();
		for (PosizioneBusLogger posizione : aggiornate) {
			posizione.setVelocitaMezzo(new RealGEZ(0.0));
			posizione.setReceived(LocalDateTime.now());
		}
		repoLogger.flush();

		for (PosizioneBusLogger posizione : aggiornate) {
			PosizioneBusLoggerDTO dati = mapper.toDTO(posizione);
			socket.convertAndSend("/info/bus/posizione", dati);
			socket.convertAndSend("/info/bus/dettagli", busService.cercaBus(posizione.getBus().getIdBus()));
		}
		return aggiornate.size();
	}

	@Override
	public int impostaFuoriServizioDopoCapolinea(LocalDateTime limite) {
		var capolineaSenzaOra = repoLogger.findByStatoServizioAndOraCapolineaIsNull(StatoServizio.CAPOLINEA);
		capolineaSenzaOra.forEach(posizione -> posizione.setOraCapolinea(
				posizione.getReceived() != null ? posizione.getReceived() : LocalDateTime.now()
		));
		repoLogger.flush();

		var scadute = repoLogger.findByStatoServizioScaduto(StatoServizio.CAPOLINEA, limite);
		for (PosizioneBusLogger posizione : scadute) {
			posizione.setStatoServizio(StatoServizio.FUORI_SERVIZIO);
			posizione.setLineaAttiva(null);
			posizione.setReceived(LocalDateTime.now());
			posizione.setOraCapolinea(null);
		}
		repoLogger.flush();

		for (PosizioneBusLogger posizione : scadute) {
			PosizioneBusLoggerDTO dati = mapper.toDTO(posizione);
			socket.convertAndSend("/info/bus/posizione", dati);
			socket.convertAndSend("/info/bus/dettagli", busService.cercaBus(posizione.getBus().getIdBus()));
		}
		return scadute.size();
	}
}