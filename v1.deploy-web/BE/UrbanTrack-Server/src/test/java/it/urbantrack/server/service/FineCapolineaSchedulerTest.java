package it.urbantrack.server.service;

import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.time.Duration;

import org.junit.jupiter.api.Test;

class FineCapolineaSchedulerTest {

	@Test
	void azzeraLaVelocitaDopoUnMinutoAlCapolinea() {
		PosizioneBusLoggerService posizioneService = mock(PosizioneBusLoggerService.class);
		when(posizioneService.azzeraVelocitaDopoCapolinea(any(LocalDateTime.class))).thenReturn(1);
		when(posizioneService.impostaFuoriServizioDopoCapolinea(any(LocalDateTime.class))).thenReturn(0);
		FineCapolineaScheduler scheduler = new FineCapolineaScheduler(posizioneService);
		LocalDateTime primaDellEsecuzione = LocalDateTime.now();

		scheduler.terminaSostaCapolinea();

		verify(posizioneService).azzeraVelocitaDopoCapolinea(argThat(limite ->
				Duration.between(limite, LocalDateTime.now().minusMinutes(1)).abs().getSeconds() <= 5
		));
	}

	@Test
	void avviaLaTransizioneDopoDueMinutiDalCapolinea() {
		PosizioneBusLoggerService posizioneService = mock(PosizioneBusLoggerService.class);
		when(posizioneService.impostaFuoriServizioDopoCapolinea(any(LocalDateTime.class))).thenReturn(0);
		FineCapolineaScheduler scheduler = new FineCapolineaScheduler(posizioneService);
		LocalDateTime primaDellEsecuzione = LocalDateTime.now();

		scheduler.terminaSostaCapolinea();

		verify(posizioneService).impostaFuoriServizioDopoCapolinea(argThat(limite ->
				Duration.between(limite, LocalDateTime.now().minusMinutes(2)).abs().getSeconds() <= 5
		));
	}
}
