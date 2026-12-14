package it.urbantrack.server.controller;

import java.util.Map;
import java.util.Arrays;
import java.util.List;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityManager; 

import it.urbantrack.server.service.SimulatoreService;
import it.urbantrack.server.service.CorsaAttivaService;
import it.urbantrack.server.service.TurnoServizioService;
import it.urbantrack.server.domain.StatoMezzo;
import it.urbantrack.server.domain.StatoServizio;

import lombok.Data;
import lombok.RequiredArgsConstructor;


// ?SERVICE: Manage the simulator's operations, allowing clients to start, stop, and check the status of the simulator.
// ?In order to do so, it uses SimulatoreService to perform the actual operations and returns appropriate responses to the client.
@RestController
@RequestMapping("/api/simulatore")
@RequiredArgsConstructor
public class SimulatoreController {

    private static final Map<String, String> TRACCIATI_PER_LINEA = Map.of(
            "RM01", "data/percorsoPMaRebibbia.txt",
            "RM02", "data/percorsoPMaMarcoSimone.txt",
            "RM03", "data/percorsoLidoCentroFiumicino.txt",
            "RM04", "data/percorsoRebibbiaPM.txt",
            "GD01", "data/percorsoMarcoSimonePM.txt",
            "FM01", "data/percorsoFiumicinoLidoCentro.txt"
    );

    private final SimulatoreService simulatoreService;
    private final CorsaAttivaService corsaAttivaService;
    private final TurnoServizioService turnoServizioService;
    private final EntityManager entityManager;

    @Data  
    public static class StartSimulatoreRequest {  
        private String busIds;  
        private String percorsoFile;  
        private Integer idLinea;
    }

    @GetMapping("/status")
    public ResponseEntity<?> getStatus() {
        boolean inEsecuzione = simulatoreService.isRunning();
        return ResponseEntity.ok(Map.of(
            "isRunning", inEsecuzione,
            "activeBusIds", simulatoreService.getBusInEsecuzione(),
            "pausedBusIds", simulatoreService.getBusInPausa(),
            "activeBusStarts", simulatoreService.getAvviiEffettiviBus(),
            "interruptedRuns", simulatoreService.getCorseInterrotte().stream().map(corsa -> Map.of(
                    "idBus", corsa.idBus(),
                    "codiceLinea", corsa.codiceLinea()
            )).toList()
        ));
    }

    @PostMapping("/start")  
    public ResponseEntity<?> start(@RequestBody(required = false) StartSimulatoreRequest req) {
        if (req == null || req.getBusIds() == null || req.getIdLinea() == null) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Seleziona un bus e una linea validi.",
                    "isRunning", simulatoreService.isRunning()
            ));
        }

        try {
            String busIds = req.getBusIds();
            List<Integer> idsBus = Arrays.stream(busIds.split(","))
                    .map(String::trim)
                    .filter(id -> !id.isEmpty())
                    .map(Integer::parseInt)
                    .distinct()
                    .collect(Collectors.toList());
            if (idsBus.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message", "Seleziona almeno un bus.",
                        "isRunning", simulatoreService.isRunning()
                ));
            }

            List<Integer> turniPresiInCarico = turnoServizioService.preparaAvvioManuale(
                    idsBus, req.getIdLinea(), LocalDateTime.now());
            String risultato = simulatoreService.avviaSimulatore(
                    busIds, req.getPercorsoFile(), req.getIdLinea());
            boolean inEsecuzione = simulatoreService.isRunning();
            if (risultato.startsWith("SUCCESSO")) {
                return ResponseEntity.ok(Map.of("message", risultato, "isRunning", inEsecuzione));
            }
            turnoServizioService.annullaTentativoAvvio(turniPresiInCarico);
            return ResponseEntity.status(409).body(Map.of("message", risultato, "isRunning", inEsecuzione));
        } catch (IllegalArgumentException | IllegalStateException e) {
            System.err.println("[UrbanTrack] Avvio simulatore rifiutato: " + e.getMessage());
            return ResponseEntity.status(409).body(Map.of(
                    "message", "Impossibile avviare la corsa con i dati selezionati.",
                    "isRunning", simulatoreService.isRunning()
            ));
        }
    }

    @PostMapping("/stop")  
    public ResponseEntity<?> stop() {  
        List<Integer> idsTermine = simulatoreService.getBusInEsecuzione();
        String risultato = simulatoreService.fermaSimulatore();
        turnoServizioService.eliminaTurniAttiviDiBus(idsTermine);
        boolean inEsecuzione = simulatoreService.isRunning();  
        return ResponseEntity.ok(Map.of(  
            "message", risultato,   
            "isRunning", inEsecuzione  
        ));  
    }  

    @PostMapping("/stop-bus")
    public ResponseEntity<?> stopBus(@RequestBody(required = false) Map<String, Object> request) {
        Object rawIds = request == null ? null : request.get("busIds");
        List<Integer> idsBus;
        try {
            idsBus = rawIds == null
                    ? List.of()
                    : Arrays.stream(String.valueOf(rawIds).split(","))
                            .map(String::trim).filter(value -> !value.isEmpty())
                            .map(Integer::parseInt).distinct().collect(Collectors.toList());
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Identificativo bus non valido.",
                    "isRunning", simulatoreService.isRunning(),
                    "activeBusIds", simulatoreService.getBusInEsecuzione()
            ));
        }

        String risultato = simulatoreService.fermaBus(idsBus);
        if (risultato.startsWith("SUCCESSO")) {
            corsaAttivaService.riportaInDeposito(idsBus);
        }
        turnoServizioService.eliminaTurniAttiviDiBus(idsBus);
        return ResponseEntity.ok(Map.of(
                "message", risultato,
                "isRunning", simulatoreService.isRunning(),
                "activeBusIds", simulatoreService.getBusInEsecuzione(),
                "pausedBusIds", simulatoreService.getBusInPausa()
        ));
    }

    @PostMapping("/pause-bus")
    public ResponseEntity<?> pauseBus(@RequestBody(required = false) Map<String, Object> request) {
        return gestisciPausa(request, true);
    }

    @PostMapping("/resume-bus")
    public ResponseEntity<?> resumeBus(@RequestBody(required = false) Map<String, Object> request) {
        Object rawIds = request == null ? null : request.get("busIds");
        List<Integer> idsBus = parseBusIds(rawIds);
        if (idsBus.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Identificativo bus non valido.", "isRunning", simulatoreService.isRunning(), "activeBusIds", simulatoreService.getBusInEsecuzione()));
        }
        String risultato = simulatoreService.riprendiBus(idsBus);
        return ResponseEntity.ok(Map.of("message", risultato, "isRunning", simulatoreService.isRunning(), "activeBusIds", simulatoreService.getBusInEsecuzione(), "pausedBusIds", simulatoreService.getBusInPausa()));
    }

    @PostMapping("/recovery/resume-bus")
    public ResponseEntity<?> resumeBusInterrotti(@RequestBody(required = false) Map<String, Object> request) {
        List<Integer> idsBus = parseBusIds(request == null ? null : request.get("busIds"));
        if (idsBus.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Identificativo bus non valido."));
        }

        var turni = turnoServizioService.getTurniInterrotti();
        int ripresi = 0;
        for (var corsa : simulatoreService.getCorseInterrotte()) {
            Integer idBus = corsa.idBus();
            if (!idsBus.contains(idBus)) continue;
            String percorso = TRACCIATI_PER_LINEA.get(corsa.codiceLinea());
            if (percorso == null) continue;
            var turno = turni.stream().filter(item -> item.getBus().getIdBus().equals(idBus)).findFirst().orElse(null);
            var avvio = turno != null
                    ? turno.getOraInizio().atZone(ZoneId.systemDefault()).toInstant()
                    : java.time.Instant.now();
            String risultato = simulatoreService.riprendiCorsaInterrotta(
                    idBus, corsa.idLinea(), percorso, avvio);

            if (!risultato.startsWith("SUCCESSO")) {
                return ResponseEntity.status(409).body(Map.of("message", risultato));
            }
            ripresi++;
        }
        if (ripresi == 0) {
            return ResponseEntity.status(404).body(Map.of("message", "Nessuna corsa interrotta da riprendere."));
        }
        return ResponseEntity.ok(Map.of(
                "message", "Corsa ripresa dall'ultima posizione registrata.",
                "isRunning", simulatoreService.isRunning(),
                "activeBusIds", simulatoreService.getBusInEsecuzione(),
                "pausedBusIds", simulatoreService.getBusInPausa()
        ));
    }

    private ResponseEntity<?> gestisciPausa(Map<String, Object> request, boolean pausa) {
        Object rawIds = request == null ? null : request.get("busIds");
        List<Integer> idsBus = parseBusIds(rawIds);
        if (idsBus.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Identificativo bus non valido.", "isRunning", simulatoreService.isRunning(), "activeBusIds", simulatoreService.getBusInEsecuzione()));
        }
        String risultato = simulatoreService.pausaBus(idsBus);
        return ResponseEntity.ok(Map.of("message", risultato, "isRunning", simulatoreService.isRunning(), "activeBusIds", simulatoreService.getBusInEsecuzione(), "pausedBusIds", simulatoreService.getBusInPausa()));
    }

    private List<Integer> parseBusIds(Object rawIds) {
        if (rawIds == null) return List.of();
        try {
            return Arrays.stream(String.valueOf(rawIds).split(","))
                    .map(String::trim).filter(value -> !value.isEmpty())
                    .map(Integer::parseInt).distinct().collect(Collectors.toList());
        } catch (NumberFormatException e) {
            return List.of();
        }
    }

    @PostMapping("/reset-bus")
    @Transactional 
    public ResponseEntity<?> resetStatoBus() {
        System.out.println("\n[DEBUG JAVA] INIZIO RESET TOTALE E RIENTRO IN DEPOSITO...");
        try {
            List<Integer> idsAttivi = simulatoreService.getBusInEsecuzione();
            simulatoreService.fermaSimulatore();
            turnoServizioService.eliminaTurniAttiviDiBus(idsAttivi);
            
            // *RESET: Update the status of all buses and their positions to "FUORI_SERVIZIO" (Out of Service)
            int posizioniAggiornate = entityManager.createQuery("UPDATE PosizioneBusLogger p SET p.statoServizio = :statoServ")
                                                .setParameter("statoServ", StatoServizio.FUORI_SERVIZIO)
                                                .executeUpdate();
            entityManager.createQuery("UPDATE PosizioneBusLogger p SET p.lineaAttiva = null").executeUpdate();
            
            int anagraficheAggiornate = entityManager.createQuery("UPDATE AnagraficaBus a SET a.stato = :statoMez")
                                                .setParameter("statoMez", StatoMezzo.FUORI_SERVIZIO)
                                                .executeUpdate();

            // *RESET: Set the speed of all buses to 0 in the database
            entityManager.createNativeQuery("UPDATE posizione_bus_logger SET velocita_mezzo = 0").executeUpdate();

            // ?DATA: Define the list of depots with their names, municipalities, and coordinates for repositioning buses
            String[][] depositi = {
                {"OSTIA ANTICA", "OSTIA", "41.736350", "12.281928"},
                {"PALOMBARA SABINA", "PALOMBARA", "42.069728", "12.767968"},
                {"ROMA PONTE MAMMOLO", "ROMA", "41.920435", "12.564280"},
                {"ROMA LAURENTINA", "ROMA", "41.825909", "12.482900"},
                {"MONITOLA", "TIVOLI", "41.952857", "12.808052"}
            };

            // ?QUERY: Prepare the SQL query to update the coordinates of buses based on their depot information
            String sqlCoordinate = "UPDATE posizione_bus_logger SET latitudine = :lat, longitudine = :lon " +
                                   "WHERE id_bus IN (SELECT id_bus FROM anagrafica_bus WHERE nome_deposito_appartenenza = :nomeDep AND comune_deposito = :comuneDep)";

            int busRiposizionati = 0;
            for (String[] dep : depositi) {
                int updated = entityManager.createNativeQuery(sqlCoordinate)
                             .setParameter("nomeDep", dep[0])
                             .setParameter("comuneDep", dep[1])
                             .setParameter("lat", Double.parseDouble(dep[2]))
                             .setParameter("lon", Double.parseDouble(dep[3]))
                             .executeUpdate();
                busRiposizionati += updated;
            }
            
            System.out.println("[DEBUG JAVA] Bus spenti e teletrasportati in deposito: " + busRiposizionati);
            System.out.println("[DEBUG JAVA] FINE RESET TOTALE");
            
            return ResponseEntity.ok(Map.of("message", "Flotta ripristinata in deposito con successo."));
        } catch (Exception e) {
            System.err.println("\n[ERRORE CRITICO JAVA] Fallimento durante il reset:");
            e.printStackTrace();
            System.err.println("[UrbanTrack] Reset flotta fallito: " + e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                    "message", "Impossibile ripristinare lo stato della flotta."));
        }
    }
}