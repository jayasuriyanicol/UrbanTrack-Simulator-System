package it.urbantrack.server.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;
import java.time.Instant;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import it.urbantrack.server.dto.NuovoTurnoRequest;
import it.urbantrack.server.entity.Linea;
import it.urbantrack.server.entity.TurnoServizio;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.repository.LineaRepository;
import it.urbantrack.server.repository.TurnoServizioRepository;
import it.urbantrack.server.entity.AnagraficaBus;

class TurnoServizioServiceTest {

    private TurnoServizioRepository turnoRepository;
    private AnagraficaBusRepository busRepository;
    private LineaRepository lineaRepository;
    private TurnoServizioService service;
    private SimulatoreService simulatoreService;

    @BeforeEach
    void setUp() {
        turnoRepository = mock(TurnoServizioRepository.class);
        busRepository = mock(AnagraficaBusRepository.class);
        lineaRepository = mock(LineaRepository.class);
        simulatoreService = mock(SimulatoreService.class);
        service = new TurnoServizioService(turnoRepository, busRepository, lineaRepository, simulatoreService);
    }

    @Test
    void rifiutaTurnoConFineUgualeAllInizioPrimaDiInterrogareIlDatabase() {
        LocalDateTime inizio = LocalDate.now().atTime(10, 0);

        assertThrows(IllegalArgumentException.class,
                () -> service.salvaTurno(richiesta(inizio, inizio, LocalDate.now())));

        verifyNoInteractions(turnoRepository, busRepository, lineaRepository);
    }

    @Test
    void rifiutaTurnoConFineAntecedenteAllInizioPrimaDiInterrogareIlDatabase() {
        LocalDateTime inizio = LocalDate.now().atTime(10, 0);

        assertThrows(IllegalArgumentException.class,
                () -> service.salvaTurno(richiesta(inizio, inizio.minusMinutes(1), LocalDate.now())));

        verifyNoInteractions(turnoRepository, busRepository, lineaRepository);
    }

    @Test
    void rifiutaDataTurnoDiversaDallaDataDiInizio() {
        LocalDate domani = LocalDate.now().plusDays(1);
        LocalDateTime inizio = LocalDate.now().atTime(10, 0);

        assertThrows(IllegalArgumentException.class,
                () -> service.salvaTurno(richiesta(inizio, inizio.plusHours(1), domani)));

        verifyNoInteractions(turnoRepository, busRepository, lineaRepository);
    }

    @Test
    void rifiutaUnTurnoConPartenzaGiaTrascorsa() {
        LocalDateTime inizio = LocalDateTime.now().minusMinutes(1);

        assertThrows(IllegalArgumentException.class,
                () -> service.salvaTurno(richiesta(inizio, inizio.plusHours(1), LocalDate.now())));

        verifyNoInteractions(turnoRepository, busRepository, lineaRepository);
    }

    @Test
    void impedisceAvvioManualePrimaDellOrarioPrenotato() {
        LocalDateTime now = LocalDateTime.now();
        TurnoServizio turno = turnoProgrammazione(1, now.plusMinutes(20), now.plusMinutes(45), false);
        when(turnoRepository.findByBus_IdBusAndOraFineAfterOrderByOraInizioAsc(1, now))
                .thenReturn(java.util.List.of(turno));

        assertDoesNotThrow(() -> service.preparaAvvioManuale(java.util.List.of(1), 7, now));
    }

    @Test
    void consenteAvvioManualeQuandoOrarioELineaCorrispondono() {
        LocalDateTime now = LocalDateTime.now();
        TurnoServizio turno = turnoProgrammazione(7, now.minusMinutes(1), now.plusMinutes(30), false);
        when(turnoRepository.marcaAvvio(12, now.minusMinutes(15), now.plusMinutes(15))).thenReturn(1);
        when(turnoRepository.findByBus_IdBusAndOraFineAfterOrderByOraInizioAsc(1, now))
                .thenReturn(java.util.List.of(turno));

        assertDoesNotThrow(() -> service.preparaAvvioManuale(java.util.List.of(1), 7, now));
        verify(turnoRepository).marcaAvvio(12, now.minusMinutes(15), now.plusMinutes(15));
    }

    @Test
    void cancellaUnTurnoFuturoNonAvviato() {
        LocalDateTime now = LocalDateTime.now();
        TurnoServizio turno = turnoProgrammazione(7, now.plusMinutes(5), now.plusMinutes(45), false);
        when(turnoRepository.findAllById(java.util.List.of(12))).thenReturn(java.util.List.of(turno));
        when(turnoRepository.cancellaTurniFuturiNonAvviati(
                eq(java.util.List.of(12)), any(LocalDateTime.class)
        )).thenReturn(1);

        service.cancellaTurni(java.util.List.of(12));

        verify(turnoRepository).cancellaTurniFuturiNonAvviati(
                eq(java.util.List.of(12)), any(LocalDateTime.class)
        );
    }

    @Test
    void impedisceLaCancellazioneDiUnTurnoGiaAvviato() {
        LocalDateTime now = LocalDateTime.now();
        TurnoServizio turno = turnoProgrammazione(7, now.plusMinutes(5), now.plusMinutes(45), true);
        when(turnoRepository.findAllById(java.util.List.of(12))).thenReturn(java.util.List.of(turno));

        assertThrows(IllegalStateException.class, () -> service.cancellaTurni(java.util.List.of(12)));
        verify(turnoRepository).cancellaTurniFuturiNonAvviati(
                eq(java.util.List.of(12)), any(LocalDateTime.class)
        );
    }

    @Test
    void eliminaTurniScadutiAllaDataRichiesta() {
        LocalDateTime oraAttuale = LocalDateTime.now();
        when(turnoRepository.eliminaTurniScaduti(oraAttuale)).thenReturn(2);

        assertEquals(2, service.eliminaTurniScaduti(oraAttuale));

        verify(turnoRepository).eliminaTurniScaduti(oraAttuale);
    }

    @Test
    void impediscePianificazioneEntro15MinutiDallAvvioEffettivo() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime inizio = now.plusMinutes(10);
        AnagraficaBus bus = new AnagraficaBus();
        Linea linea = new Linea();
        linea.setIdLinea(1);
        when(busRepository.findByIdForUpdate(1)).thenReturn(Optional.of(bus));
        when(lineaRepository.findById(1)).thenReturn(Optional.of(linea));
        when(turnoRepository.existsSovrapposizioni(any(Integer.class), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(false);
        when(simulatoreService.getAvvioEffettivoBus(1)).thenReturn(Instant.now());

        assertThrows(IllegalStateException.class,
                () -> service.salvaTurno(richiesta(inizio, inizio.plusHours(1), inizio.toLocalDate())));
    }

    private NuovoTurnoRequest richiesta(LocalDateTime inizio, LocalDateTime fine, LocalDate dataTurno) {
        NuovoTurnoRequest request = new NuovoTurnoRequest();
        request.setIdBus(1);
        request.setIdLinea(1);
        request.setDataTurno(dataTurno);
        request.setOraInizio(inizio);
        request.setOraFine(fine);
        return request;
    }

    private TurnoServizio turnoProgrammazione(
            Integer idLinea,
            LocalDateTime inizio,
            LocalDateTime fine,
            boolean avviato
    ) {
        Linea linea = new Linea();
        linea.setIdLinea(idLinea);
        linea.setCodiceLinea("RM01");
        TurnoServizio turno = new TurnoServizio();
        turno.setLinea(linea);
        turno.setOraInizio(inizio);
        turno.setOraFine(fine);
        turno.setIdTurno(12);
        turno.setAvviato(avviato);
        return turno;
    }
}