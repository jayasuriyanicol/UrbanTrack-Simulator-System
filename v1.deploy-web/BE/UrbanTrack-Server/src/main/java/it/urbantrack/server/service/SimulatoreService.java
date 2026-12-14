package it.urbantrack.server.service;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.time.Duration;
import java.time.Instant;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SimulatoreService {

    private final CorsaAttivaService corsaAttivaService;
    private final Map<Long, ProcessoCorsa> processiAttivi = new HashMap<>();

    // *STATUS: Keep track of the last output lines from the simulator process, up to a maximum buffer size.
    private final List<String> ultimeRighe = new CopyOnWriteArrayList<>();
    private static final int MAX_RIGHE_BUFFER = 200;

    // *STATUS: Path to the simulator executable, can be configured via environment variable SIMULATORE_PATH.
    @Value("${SIMULATORE_PATH:}")
    private String pathConfigurato;

    @Value("${simulator.secret}")
    private String secretSimulatore;

    // ?GRACE: Time in milliseconds to wait after starting the process before checking if it's still alive.
    private static final long GRACE_PERIOD_MS = 700;

    private record ProcessoCorsa(long generazione, Process processo, List<Integer> idsBus, Integer idLinea,
                                 String percorsoFile, Instant avvioEffettivo) {}
    private record StatoPausa(Integer idLinea, String percorsoFile, Instant scadenza, Instant avvioEffettivo,
                              Double latitudine, Double longitudine) {}

    private final ConcurrentHashMap<Integer, StatoPausa> pauseBus = new ConcurrentHashMap<>();
    private final Set<Integer> corseCompletate = ConcurrentHashMap.newKeySet();
    private final ConcurrentHashMap<Integer, Long> generazioneAttivaPerBus = new ConcurrentHashMap<>();
    private long generazioneProcesso;

    public synchronized boolean isRunning() {
        processiAttivi.entrySet().removeIf(entry -> !entry.getValue().processo().isAlive());
        return !processiAttivi.isEmpty();
    }

    private boolean isBusRunningInternal(Integer idBus) {
        return processiAttivi.values().stream().anyMatch(run -> run.idsBus().contains(idBus));
    }

    public synchronized boolean isBusRunning(Integer idBus) {
        isRunning();
        return isBusRunningInternal(idBus);
    }

    public List<String> ultimoOutput() {
        return Collections.unmodifiableList(ultimeRighe);
    }

    private File risolviCartellaSimulatore() {
        if (pathConfigurato != null && !pathConfigurato.isBlank()) {
            return new File(pathConfigurato);
        }
        // ?If no path is configured, assume the default relative path from the current working directory.
        File workingDir = new File(System.getProperty("user.dir"));
        return new File(workingDir, "../../Nicol/build").getAbsoluteFile();
    }

    public synchronized String avviaSimulatore(String busIds, String percorsoFile, Integer idLinea) {
        return avviaSimulatore(busIds, percorsoFile, idLinea, false, null, null, null);
    }

    public synchronized String avviaTurnoProgrammato(String busIds, String percorsoFile, Integer idLinea) {
        return avviaSimulatore(busIds, percorsoFile, idLinea, true, null, null, null);
    }

    private String avviaSimulatore(String busIds, String percorsoFile, Integer idLinea, boolean avvioProgrammato,
                                   Instant avvioEffettivoOverride, Double latitudineRipresa, Double longitudineRipresa) {
        // Gli avvii sono consentiti indipendentemente da altre corse, purché i singoli bus siano liberi.

        String targetBuses = (busIds != null && !busIds.trim().isEmpty()) ? busIds : "1";
        String targetRoute = (percorsoFile != null && !percorsoFile.trim().isEmpty()) ? percorsoFile : "data/percorsoRebibbiaPM.txt";
        List<Integer> idsBus = new ArrayList<>();
        try {
            Arrays.stream(targetBuses.split(","))
                    .map(String::trim)
                    .filter(id -> !id.isEmpty())
                    .map(Integer::parseInt)
                    .distinct()
                    .forEach(idsBus::add);
        } catch (NumberFormatException e) {
            return "ERRORE ! Identificativo bus non valido.";
        }
        if (idsBus.isEmpty() || idLinea == null) {
            return "ERRORE ! Seleziona un bus e una linea validi.";
        }
        List<Integer> busGiaInEsecuzione = processiAttivi.values().stream()
                .flatMap(run -> run.idsBus().stream())
                .filter(idsBus::contains)
                .distinct()
                .toList();
        if (!busGiaInEsecuzione.isEmpty()) {
            return "ERRORE ! Il bus " + busGiaInEsecuzione + " ha già una corsa in esecuzione.";
        }

        File cartellaSimulatore = risolviCartellaSimulatore();

        if (!cartellaSimulatore.isDirectory()) {
            String dettaglio = "Cartella del simulatore non trovata: "
                    + cartellaSimulatore.getAbsolutePath();
            System.err.println("[UrbanTrackSim] " + dettaglio);
            ultimeRighe.clear();
            ultimeRighe.add(dettaglio);
            return "ERRORE ! Il simulatore non è disponibile. Contatta l'amministratore.";
        }

        File eseguibile = new File(cartellaSimulatore, "UrbanTrackSim");
        if (!eseguibile.isFile() && System.getProperty("os.name").toLowerCase().contains("win")) {
            File exe = new File(cartellaSimulatore, "UrbanTrackSim.exe");
            if (exe.isFile()) eseguibile = exe;
        }
        if (!eseguibile.isFile()) {
            String dettaglio = "Eseguibile del simulatore non trovato: " + eseguibile.getAbsolutePath();
            System.err.println("[UrbanTrackSim] " + dettaglio);
            ultimeRighe.clear();
            ultimeRighe.add(dettaglio);
            return "ERRORE ! Il simulatore non è configurato correttamente. Contatta l'amministratore.";
        }

        File fileRoute = new File(cartellaSimulatore, targetRoute);
        if (!fileRoute.isFile()) {
            File cartellaSorgente = new File(
                    System.getProperty("user.dir"),
                    "../../Nicol"
            ).getAbsoluteFile();
            fileRoute = new File(cartellaSorgente, targetRoute);
        }
        if (!fileRoute.isFile()) {
            String dettaglio = "File del percorso non trovato: " + fileRoute.getAbsolutePath();
            System.err.println("[UrbanTrackSim] " + dettaglio);
            ultimeRighe.clear();
            ultimeRighe.add(dettaglio);
            return "ERRORE ! Il percorso selezionato non è disponibile. Scegli un'altra linea.";
        }

        try {
            ultimeRighe.clear();

            ArrayList<String> comando = new ArrayList<>(List.of(
                    eseguibile.getAbsolutePath(), "--bus", targetBuses,
                    "--percorso", fileRoute.getAbsolutePath(), "--linea", idLinea.toString()));
            if (latitudineRipresa != null && longitudineRipresa != null) {
                comando.add("--resume-lat");
                comando.add(latitudineRipresa.toString());
                comando.add("--resume-lon");
                comando.add(longitudineRipresa.toString());
            }

            ProcessBuilder builder = new ProcessBuilder(comando);
            builder.directory(cartellaSimulatore);
            builder.redirectErrorStream(true);
            builder.environment().put("URBANTRACK_SIMULATOR_SECRET", secretSimulatore);

            try {
                corsaAttivaService.assegnaPercorso(idsBus, idLinea);
            } catch (IllegalArgumentException e) {
                System.err.println("[UrbanTrackSim] Parametri non validi: " + e.getMessage());
                ultimeRighe.clear();
                ultimeRighe.add(e.getMessage());
                return "ERRORE ! I parametri della corsa non sono validi.";
            }

            Process processoAvviato = builder.start();
            corseCompletate.removeAll(idsBus);

            Thread threadLettura = new Thread(() -> {
                try (BufferedReader reader = new BufferedReader(
                        new InputStreamReader(processoAvviato.getInputStream(), StandardCharsets.UTF_8))) {
                    String riga;
                    while ((riga = reader.readLine()) != null) {
                        System.out.println("[UrbanTrackSim] " + riga);
                        ultimeRighe.add(riga);
                        while (ultimeRighe.size() > MAX_RIGHE_BUFFER) {
                            ultimeRighe.remove(0);
                        }
                    }
                } catch (IOException e) {
                    if (processoAvviato.isAlive()) {
                        System.err.println("[UrbanTrackSim] Lettura output non riuscita: " + e.getMessage());
                    }
                }
            }, "simulatore-output-reader");
            threadLettura.setDaemon(true);
            threadLettura.start();

            try {
                Thread.sleep(GRACE_PERIOD_MS);
            } catch (InterruptedException ie) {
                Thread.currentThread().interrupt();
            }

            if (!processoAvviato.isAlive()) {
                int codice = processoAvviato.exitValue();
                corsaAttivaService.rimuoviPercorso(idsBus);
                if (codice == 0) {
                    corseCompletate.addAll(idsBus);
                    return "SUCCESSO ! Il tragitto è già completato dall'ultima posizione registrata.";
                }
                System.err.println("[UrbanTrackSim] Terminazione anomala per i bus " + idsBus
                        + " (codice " + codice + "): " + String.join(" | ", ultimeRighe));
                return "ERRORE ! Il simulatore non è riuscito ad avviare la corsa. Controlla i log del server.";
            }

            Instant avvioEffettivo = avvioEffettivoOverride != null ? avvioEffettivoOverride : Instant.now();
            long generazione = ++generazioneProcesso;
            idsBus.forEach(idBus -> generazioneAttivaPerBus.put(idBus, generazione));
            processiAttivi.put(processoAvviato.pid(), new ProcessoCorsa(
                    generazione, processoAvviato, List.copyOf(idsBus), idLinea, targetRoute, avvioEffettivo));
            List<Integer> idsCorsa = List.copyOf(idsBus);
            processoAvviato.onExit().thenAccept(processoTerminato -> {
                synchronized (SimulatoreService.this) {
                    ProcessoCorsa attuale = processiAttivi.get(processoTerminato.pid());
                    if (attuale != null && attuale.generazione() == generazione) {
                        processiAttivi.remove(processoTerminato.pid());
                    }
                    boolean ancoraAttuale = idsCorsa.stream().allMatch(idBus ->
                            generazione == generazioneAttivaPerBus.getOrDefault(idBus, -1L));
                    if (ancoraAttuale && processoTerminato.exitValue() == 0) {
                        corseCompletate.addAll(idsCorsa);
                    }
                    idsCorsa.forEach(idBus ->
                            generazioneAttivaPerBus.remove(idBus, generazione));
                }
            });
            return "SUCCESSO ! Corsa avviata correttamente.";

        } catch (IOException e) {
            System.err.println("[UrbanTrackSim] Avvio del processo non riuscito: " + e.getMessage());
            corsaAttivaService.rimuoviPercorso(idsBus);
            return "ERRORE ! Impossibile avviare il simulatore. Contatta l'amministratore.";
        }
    }

    public synchronized String fermaSimulatore() {
        isRunning();
        if (processiAttivi.isEmpty()) {
            pauseBus.clear();
            corseCompletate.clear();
            generazioneAttivaPerBus.clear();
            return "ERRORE ! Il simulatore è già fermo.";
        }
        List<ProcessoCorsa> attivi = List.copyOf(processiAttivi.values());
        processiAttivi.clear();
        attivi.forEach(run -> {
            run.processo().destroyForcibly();
            corsaAttivaService.rimuoviPercorso(run.idsBus());
        });
        pauseBus.clear();
        return "SUCCESSO ! Simulatori arrestati correttamente.";
    }

    public synchronized List<Integer> getBusInEsecuzione() {
        isRunning();
        return processiAttivi.values().stream()
                .flatMap(run -> run.idsBus().stream())
                .distinct()
                .sorted()
                .toList();
    }

    public synchronized List<Integer> getBusInPausa() {
        scadenzaPause();
        return pauseBus.keySet().stream().distinct().sorted().toList();
    }

    public synchronized boolean isBusInPausa(Integer idBus) {
        scadenzaPause();
        return pauseBus.containsKey(idBus);
    }

    public synchronized String fermaBus(List<Integer> idsBus) {
        isRunning();
        if (idsBus == null || idsBus.isEmpty()) {
            return "ERRORE ! Seleziona almeno un bus da arrestare.";
        }

        idsBus.forEach(pauseBus::remove);
        idsBus.forEach(corseCompletate::remove);
        idsBus.forEach(generazioneAttivaPerBus::remove);

        int rimossi = 0;
        idsBus.forEach(corseCompletate::remove);
        for (Map.Entry<Long, ProcessoCorsa> entry : List.copyOf(processiAttivi.entrySet())) {
            ProcessoCorsa corsa = entry.getValue();
            List<Integer> busDaArrestare = corsa.idsBus().stream()
                    .filter(idsBus::contains)
                    .toList();
            if (!busDaArrestare.isEmpty()) {
                List<Integer> busDaRiavviare = corsa.idsBus().stream()
                        .filter(idBus -> !idsBus.contains(idBus))
                        .toList();
                Map<Integer, CorsaAttivaService.PosizioneSnapshot> posizioni = new HashMap<>();
                busDaRiavviare.forEach(idBus -> posizioni.put(
                        idBus, corsaAttivaService.getPosizioneSnapshot(idBus)));
                corsa.processo().destroyForcibly();
                corsaAttivaService.rimuoviPercorso(busDaArrestare);
                processiAttivi.remove(entry.getKey());
                busDaRiavviare.forEach(idBus -> {
                    var posizione = posizioni.get(idBus);
                    avviaSimulatore(String.valueOf(idBus), corsa.percorsoFile(), corsa.idLinea(),
                            false, corsa.avvioEffettivo(),
                            posizione == null ? null : posizione.latitudine(),
                            posizione == null ? null : posizione.longitudine());
                });
                rimossi += busDaArrestare.size();
            }
        }

        if (rimossi == 0) {
            corsaAttivaService.rimuoviPercorso(idsBus);
            return "SUCCESSO ! Corsa interrotta arrestata per i bus selezionati.";
        }

        return "SUCCESSO ! Corsa arrestata per i bus selezionati.";
    }

    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);

    public synchronized String pausaBus(List<Integer> idsBus) {
        isRunning();
        if (idsBus == null || idsBus.isEmpty()) {
            return "ERRORE ! Seleziona almeno un bus da mettere in pausa.";
        }

        int rimossi = 0;
        for (Map.Entry<Long, ProcessoCorsa> entry : List.copyOf(processiAttivi.entrySet())) {
            ProcessoCorsa corsa = entry.getValue();
            List<Integer> busDaPausare = corsa.idsBus().stream().filter(idsBus::contains).toList();
            if (!busDaPausare.isEmpty()) {
                List<Integer> busDaRiavviare = corsa.idsBus().stream()
                        .filter(idBus -> !idsBus.contains(idBus))
                        .toList();
                Map<Integer, CorsaAttivaService.PosizioneSnapshot> posizioni = new HashMap<>();
                corsa.idsBus().forEach(idBus -> posizioni.put(
                        idBus, corsaAttivaService.getPosizioneSnapshot(idBus)));
                corsa.processo().destroyForcibly();
                corsaAttivaService.rimuoviPercorso(busDaPausare);
                busDaPausare.forEach(busId -> {
                    CorsaAttivaService.PosizioneSnapshot snapshot = posizioni.get(busId);
                    Double latitudine = snapshot != null ? snapshot.latitudine() : null;
                    Double longitudine = snapshot != null ? snapshot.longitudine() : null;
                    pauseBus.put(busId, new StatoPausa(corsa.idLinea(), corsa.percorsoFile(),
                            Instant.now().plusSeconds(600), corsa.avvioEffettivo(), latitudine, longitudine));
                });
                processiAttivi.remove(entry.getKey());
                busDaRiavviare.forEach(idBus -> {
                    var posizione = posizioni.get(idBus);
                    avviaSimulatore(String.valueOf(idBus), corsa.percorsoFile(), corsa.idLinea(),
                            false, corsa.avvioEffettivo(),
                            posizione == null ? null : posizione.latitudine(),
                            posizione == null ? null : posizione.longitudine());
                });
                rimossi += busDaPausare.size();
            }
        }

        if (rimossi == 0) return "ERRORE ! Nessuna corsa attiva trovata per i bus selezionati.";
        scheduler.schedule(() -> scadenzaPause(), 10, TimeUnit.MINUTES);
        return "SUCCESSO ! Corsa bloccata all'ultima posizione. Riprendi entro 10 minuti.";
    }

    public synchronized String riprendiBus(List<Integer> idsBus) {
        isRunning();
        if (idsBus == null || idsBus.isEmpty()) {
            return "ERRORE ! Seleziona almeno un bus da riprendere.";
        }

        int ripresi = 0;
        for (Integer busId : idsBus) {
            StatoPausa stato = pauseBus.remove(busId);
            if (stato == null) continue;
            if (Instant.now().isAfter(stato.scadenza())) {
                corsaAttivaService.rimuoviPercorso(List.of(busId));
                continue;
            }

            String esito = avviaSimulatore(String.valueOf(busId), stato.percorsoFile(), stato.idLinea(), false, stato.avvioEffettivo(), stato.latitudine(), stato.longitudine());
            if (!esito.startsWith("SUCCESSO")) {
                pauseBus.put(busId, stato);
                return "ERRORE ! " + esito;
            }
            ripresi++;
        }

        if (ripresi == 0) return "ERRORE ! Nessuna pausa valida da riprendere.";
        return "SUCCESSO ! Corsa ripresa e messa in movimento.";
    }

    public synchronized String riprendiCorsaInterrotta(Integer idBus, Integer idLinea, String percorsoFile,
                                                        Instant avvioEffettivo) {
        CorsaAttivaService.PosizioneSnapshot snapshot = corsaAttivaService.getPosizioneSnapshot(idBus);
        Double latitudine = snapshot != null ? snapshot.latitudine() : null;
        Double longitudine = snapshot != null ? snapshot.longitudine() : null;
        return avviaSimulatore(String.valueOf(idBus), percorsoFile, idLinea, false,
                avvioEffettivo, latitudine, longitudine);
    }

    private synchronized void scadenzaPause() {
        pauseBus.entrySet().removeIf(entry -> {
            if (Instant.now().isAfter(entry.getValue().scadenza())) {
                corsaAttivaService.rimuoviPercorso(List.of(entry.getKey()));
                return true;
            }
            return false;
        });
    }

    public synchronized Instant getAvvioEffettivoBus(Integer idBus) {
        isRunning();
        Instant avvioAttivo = processiAttivi.values().stream()
                .filter(run -> run.idsBus().contains(idBus))
                .map(ProcessoCorsa::avvioEffettivo)
                .findFirst()
                .orElse(null);
        if (avvioAttivo != null) return avvioAttivo;

        scadenzaPause();
        StatoPausa stato = pauseBus.get(idBus);
        return stato != null ? stato.avvioEffettivo() : null;
    }

    public synchronized Map<Integer, String> getAvviiEffettiviBus() {
        isRunning();
        scadenzaPause();
        Map<Integer, String> avvii = new HashMap<>();
        processiAttivi.values().forEach(run -> run.idsBus().forEach(idBus ->
                avvii.put(idBus, run.avvioEffettivo().toString())));
        pauseBus.forEach((idBus, stato) -> avvii.put(idBus, stato.avvioEffettivo().toString()));
        return avvii;
    }

    public synchronized List<CorsaAttivaService.CorsaPersistita> getCorseInterrotte() {
        getBusInPausa();
        return corsaAttivaService.getCorsePersistite().stream()
                .filter(corsa -> !isBusRunning(corsa.idBus()))
                .filter(corsa -> !pauseBus.containsKey(corsa.idBus()))
                .filter(corsa -> !corseCompletate.contains(corsa.idBus()))
                .toList();
    }
}