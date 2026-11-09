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
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SimulatoreService {

    private final CorsaAttivaService corsaAttivaService;
    private Process processoSimulatore = null;
    private List<Integer> busAttivi = List.of();

    // *STATUS: Keep track of the last output lines from the simulator process, up to a maximum buffer size.
    private final List<String> ultimeRighe = new CopyOnWriteArrayList<>();
    private static final int MAX_RIGHE_BUFFER = 200;

    // *STATUS: Path to the simulator executable, can be configured via environment variable SIMULATORE_PATH.
    @Value("${SIMULATORE_PATH:}")
    private String pathConfigurato;

    // ?GRACE: Time in milliseconds to wait after starting the process before checking if it's still alive.
    private static final long GRACE_PERIOD_MS = 700;

    public boolean isRunning() {
        if (processoSimulatore != null && processoSimulatore.isAlive()) {
            return true;
        }
        if (processoSimulatore != null) {
            processoSimulatore = null;
            // A naturally completed trip keeps its last GPS position and active line at the terminus.
            busAttivi = List.of();
        }
        return false;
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

    public String avviaSimulatore(String busIds, String percorsoFile, Integer idLinea) {
        if (isRunning()) {
            return "Il simulatore è già in esecuzione.";
        }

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

        File cartellaSimulatore = risolviCartellaSimulatore();

        if (!cartellaSimulatore.isDirectory()) {
            String msg = "ERRORE ! Cartella del simulatore non trovata: " + cartellaSimulatore.getAbsolutePath()
                    + " — se la struttura del tuo repo è diversa dallo standard, imposta SIMULATORE_PATH nel .env del backend.";
            ultimeRighe.clear();
            ultimeRighe.add(msg);
            return msg;
        }

        File eseguibile = new File(cartellaSimulatore, "UrbanTrackSim");
        if (!eseguibile.isFile()) {
            String msg = "ERRORE ! Eseguibile del simulatore non trovato: " + eseguibile.getAbsolutePath()
                    + " — hai eseguito 'cmake --build build' in questa cartella?";
            ultimeRighe.clear();
            ultimeRighe.add(msg);
            return msg;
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
            String msg = "ERRORE ! Il file del percorso non esiste: " + fileRoute.getAbsolutePath()
                    + " — il percorso non è presente né nella cartella del simulatore "
                    + cartellaSimulatore.getAbsolutePath() + "/data/ né in "
                    + new File(System.getProperty("user.dir"), "../../Nicol/data").getAbsolutePath() + ".";
            ultimeRighe.clear();
            ultimeRighe.add(msg);
            return msg;
        }

        try {
            ultimeRighe.clear();

            ProcessBuilder builder = new ProcessBuilder(
                    "./UrbanTrackSim",
                    "--bus", targetBuses,
                    "--percorso", fileRoute.getAbsolutePath(),
                    "--linea", idLinea.toString()
            );
            builder.directory(cartellaSimulatore);
            builder.redirectErrorStream(true);

            try {
                corsaAttivaService.assegnaPercorso(idsBus, idLinea);
            } catch (IllegalArgumentException e) {
                String msg = "ERRORE ! " + e.getMessage();
                ultimeRighe.clear();
                ultimeRighe.add(msg);
                return msg;
            }

            processoSimulatore = builder.start();
            Process processoAvviato = processoSimulatore;
            busAttivi = List.copyOf(idsBus);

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
                } catch (IOException ignored) {
                  
                }
            }, "simulatore-output-reader");
            threadLettura.setDaemon(true);
            threadLettura.start();

            try {
                Thread.sleep(GRACE_PERIOD_MS);
            } catch (InterruptedException ie) {
                Thread.currentThread().interrupt();
            }

            if (!processoSimulatore.isAlive()) {
                int codice = processoSimulatore.exitValue();
                String dettaglio = String.join(" | ", ultimeRighe);
                processoSimulatore = null;
                corsaAttivaService.rimuoviPercorso(busAttivi);
                busAttivi = List.of();
                return "ERRORE ! Il simulatore si è arrestato subito dopo l'avvio (codice uscita " + codice + "). "
                        + (dettaglio.isEmpty() ? "Nessun output catturato." : dettaglio);
            }

            return "SUCCESSO ! Simulatore avviato con i parametri: Bus [" + targetBuses + "] su [" + targetRoute + "] — cartella: " + cartellaSimulatore.getAbsolutePath();

        } catch (IOException e) {
            e.printStackTrace();
            corsaAttivaService.rimuoviPercorso(idsBus);
            busAttivi = List.of();
            return "ERRORE ! " + e.getMessage();
        }
    }

    public String fermaSimulatore() {
        if (!isRunning()) {
            return "ERRORE ! Il simulatore è già fermo.";
        }
        processoSimulatore.destroyForcibly();
        processoSimulatore = null;
        corsaAttivaService.rimuoviPercorso(busAttivi);
        busAttivi = List.of();
        return "SUCCESSO ! Simulatore è stato arrestato correttamente.";
    }
}