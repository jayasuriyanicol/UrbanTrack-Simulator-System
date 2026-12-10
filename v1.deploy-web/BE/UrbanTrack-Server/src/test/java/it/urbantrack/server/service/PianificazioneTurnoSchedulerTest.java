package it.urbantrack.server.service;

import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.entity.Linea;
import it.urbantrack.server.entity.TurnoServizio;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PianificazioneTurnoSchedulerTest {

    @Test
    void eliminaPeriodicamenteIturniScaduti() {
        TurnoServizioService turni = mock(TurnoServizioService.class);
        PianificazioneTurnoScheduler scheduler = new PianificazioneTurnoScheduler(turni, mock(SimulatoreService.class));

        scheduler.eliminaTurniScaduti();

        verify(turni).eliminaTurniScaduti(any());
    }

    @Test
    void avviaAutomaticamenteInUnSoloProcessoIBusDellaStessaLinea() {
        TurnoServizioService turni = mock(TurnoServizioService.class);
        SimulatoreService simulatore = mock(SimulatoreService.class);
        PianificazioneTurnoScheduler scheduler = new PianificazioneTurnoScheduler(turni, simulatore);
        when(turni.acquisisciTurniDaAvviare(any())).thenReturn(List.of(
                turno(1, 21, "RM01"),
                turno(2, 21, "RM01")
        ));
        when(simulatore.avviaTurnoProgrammato(
                "1,2",
                "data/percorsoPMaRebibbia.txt",
                21
        )).thenReturn("SUCCESSO");

        scheduler.avviaTurniInOrario();

        verify(simulatore).avviaTurnoProgrammato(
                "1,2",
                "data/percorsoPMaRebibbia.txt",
                21
        );
    }

    @Test
    void ripristinaIlTurnoQuandoIlSimulatoreNonParte() {
        TurnoServizioService turni = mock(TurnoServizioService.class);
        SimulatoreService simulatore = mock(SimulatoreService.class);
        PianificazioneTurnoScheduler scheduler = new PianificazioneTurnoScheduler(turni, simulatore);
        when(turni.acquisisciTurniDaAvviare(any())).thenReturn(List.of(turno(1, 21, "RM01")));
        when(simulatore.avviaTurnoProgrammato(
                "1",
                "data/percorsoPMaRebibbia.txt",
                21
        )).thenReturn("ERRORE");

        scheduler.avviaTurniInOrario();

        verify(turni).annullaTentativoAvvio(1);
    }

    private TurnoServizio turno(Integer idBus, Integer idLinea, String codiceLinea) {
        AnagraficaBus bus = new AnagraficaBus();
        bus.setIdBus(idBus);
        Linea linea = new Linea();
        linea.setIdLinea(idLinea);
        linea.setCodiceLinea(codiceLinea);
        TurnoServizio turno = new TurnoServizio();
        turno.setBus(bus);
        turno.setLinea(linea);
        turno.setOraInizio(LocalDateTime.now());
        turno.setOraFine(LocalDateTime.now().plusMinutes(30));
        turno.setIdTurno(idBus);
        return turno;
    }
}
