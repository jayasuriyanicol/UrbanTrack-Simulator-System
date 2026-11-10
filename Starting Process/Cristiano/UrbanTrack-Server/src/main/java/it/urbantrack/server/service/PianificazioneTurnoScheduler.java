package it.urbantrack.server.service;

import it.urbantrack.server.entity.TurnoServizio;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class PianificazioneTurnoScheduler {

    private static final Map<String, String> TRACCIATI_PER_LINEA = Map.of(
            "RM01", "data/percorsoPMaRebibbia.txt",
            "RM02", "data/percorsoPMaMarcoSimone.txt",
            "RM03", "data/percorsoLidoCentroFiumicino.txt",
            "RM04", "data/percorsoRebibbiaPM.txt",
            "GD01", "data/percorsoMarcoSimonePM.txt",
            "FM01", "data/percorsoFiumicinoLidoCentro.txt"
    );

    private final TurnoServizioService turnoServizioService;
    private final SimulatoreService simulatoreService;

    @Scheduled(fixedDelay = 1000)
    public void avviaTurniInOrario() {
        List<TurnoServizio> turni = turnoServizioService.acquisisciTurniDaAvviare(LocalDateTime.now());
        if (turni.isEmpty()) return;

        Map<Integer, List<TurnoServizio>> perLinea = new LinkedHashMap<>();
        for (TurnoServizio turno : turni) {
            perLinea.computeIfAbsent(turno.getLinea().getIdLinea(), ignored -> new ArrayList<>()).add(turno);
        }

        perLinea.values().forEach(this::avviaGruppo);
    }

    @Scheduled(fixedDelay = 60000, initialDelay = 60000)
    public void eliminaTurniScaduti() {
        int eliminati = turnoServizioService.eliminaTurniScaduti(LocalDateTime.now());
        if (eliminati > 0) {
            System.out.println("[Pianificazione] Eliminati " + eliminati + " turni scaduti.");
        }
    }

    private void avviaGruppo(List<TurnoServizio> turni) {
        List<TurnoServizio> busGiaInCorsa = turni.stream()
                .filter(turno -> simulatoreService.isBusRunning(turno.getBus().getIdBus()))
                .toList();
        ripristinaTurni(busGiaInCorsa);
        List<TurnoServizio> turniAvviabili = turni.stream()
                .filter(turno -> !busGiaInCorsa.contains(turno))
                .toList();
        if (turniAvviabili.isEmpty()) return;

        TurnoServizio primo = turniAvviabili.get(0);
        String codiceLinea = primo.getLinea().getCodiceLinea();
        String percorso = TRACCIATI_PER_LINEA.get(codiceLinea);
        if (percorso == null) {
            ripristinaTurni(turniAvviabili);
            System.err.println("[Pianificazione] Nessun tracciato configurato per la linea " + codiceLinea + ".");
            return;
        }

        String busIds = turniAvviabili.stream()
                .map(turno -> turno.getBus().getIdBus())
                .distinct()
                .map(String::valueOf)
                .collect(Collectors.joining(","));
        String risultato = simulatoreService.avviaTurnoProgrammato(busIds, percorso, primo.getLinea().getIdLinea());
        if (!risultato.startsWith("SUCCESSO")) {
            ripristinaTurni(turniAvviabili);
            System.err.println("[Pianificazione] Avvio automatico fallito per la linea "
                    + codiceLinea + " e i bus [" + busIds + "]: " + risultato);
            return;
        }

        System.out.println("[Pianificazione] Avviato automaticamente il turno della linea "
                + codiceLinea + " per i bus [" + busIds + "].");
    }

    private void ripristinaTurni(List<TurnoServizio> turni) {
        turni.forEach(turno -> turnoServizioService.annullaTentativoAvvio(turno.getIdTurno()));
    }
}
