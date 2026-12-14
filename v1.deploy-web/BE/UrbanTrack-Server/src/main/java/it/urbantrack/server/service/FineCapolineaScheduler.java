package it.urbantrack.server.service;

import java.time.LocalDateTime;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class FineCapolineaScheduler {

	private static final long DURATA_PRIMA_DI_FERMARE_MINUTI = 1;
	private static final long DURATA_CAPOLINEA_MINUTI = 2;

	private final PosizioneBusLoggerService posizioneBusLoggerService;

	@Scheduled(fixedDelay = 1000)
	public void terminaSostaCapolinea() {
		int fermati = posizioneBusLoggerService.azzeraVelocitaDopoCapolinea(
				LocalDateTime.now().minusMinutes(DURATA_PRIMA_DI_FERMARE_MINUTI)
		);
		if (fermati > 0) {
			System.out.println("[Servizio] Velocità azzerata per " + fermati
					+ " bus in sosta al capolinea da almeno un minuto.");
		}

		int aggiornati = posizioneBusLoggerService.impostaFuoriServizioDopoCapolinea(
				LocalDateTime.now().minusMinutes(DURATA_CAPOLINEA_MINUTI)
		);
		if (aggiornati > 0) {
			System.out.println("[Servizio] " + aggiornati
					+ " bus passati automaticamente da CAPOLINEA a FUORI_SERVIZIO.");
		}
	}
}
