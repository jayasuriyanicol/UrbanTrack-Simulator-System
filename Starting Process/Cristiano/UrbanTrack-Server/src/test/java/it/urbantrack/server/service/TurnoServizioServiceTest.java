package it.urbantrack.server.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import it.urbantrack.server.dto.NuovoTurnoRequest;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.repository.LineaRepository;
import it.urbantrack.server.repository.TurnoServizioRepository;

class TurnoServizioServiceTest {

    private TurnoServizioRepository turnoRepository;
    private AnagraficaBusRepository busRepository;
    private LineaRepository lineaRepository;
    private TurnoServizioService service;

    @BeforeEach
    void setUp() {
        turnoRepository = mock(TurnoServizioRepository.class);
        busRepository = mock(AnagraficaBusRepository.class);
        lineaRepository = mock(LineaRepository.class);
        service = new TurnoServizioService(turnoRepository, busRepository, lineaRepository);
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

    private NuovoTurnoRequest richiesta(LocalDateTime inizio, LocalDateTime fine, LocalDate dataTurno) {
        NuovoTurnoRequest request = new NuovoTurnoRequest();
        request.setIdBus(1);
        request.setIdLinea(1);
        request.setDataTurno(dataTurno);
        request.setOraInizio(inizio);
        request.setOraFine(fine);
        return request;
    }
}
