package it.urbantrack.server.controller;

import java.util.Map;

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
import it.urbantrack.server.domain.StatoMezzo;
import it.urbantrack.server.domain.StatoServizio;

import lombok.Data;
import lombok.RequiredArgsConstructor;


// ?SERVICE: Manage the simulator's operations, allowing clients to start, stop, and check the status of the simulator.
// ?In order to do so, it uses SimulatoreService to perform the actual operations and returns appropriate responses to the client.
@RestController
@RequestMapping("/api/simulatore")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class SimulatoreController {

    private final SimulatoreService simulatoreService;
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
            "ultimoOutput", simulatoreService.ultimoOutput()  
        ));  
    }

    @PostMapping("/start")  
    public ResponseEntity<?> start(@RequestBody(required = false) StartSimulatoreRequest req) {
        
        // *EXTRACTION: params of the request body, with default values if null or empty
        String busIds = (req != null) ? req.getBusIds() : "1";  
        String percorsoFile = (req != null) ? req.getPercorsoFile() : "data/percorsoRebibbiaPM.txt";
        Integer idLinea = (req != null) ? req.getIdLinea() : null;
        
        System.out.println("\n[DEBUG JAVA] Dati ricevuti da React -> Bus: " + busIds + " | File: " + percorsoFile + "\n");
        // *LINK: call the service to start the simulator and get the result message
        String risultato = simulatoreService.avviaSimulatore(busIds, percorsoFile, idLinea);
        boolean inEsecuzione = simulatoreService.isRunning();
        
        return ResponseEntity.ok(Map.of(  
            "message", risultato,   
            "isRunning", inEsecuzione  
        ));  
    }

    @PostMapping("/stop")  
    public ResponseEntity<?> stop() {  
        String risultato = simulatoreService.fermaSimulatore();  
        boolean inEsecuzione = simulatoreService.isRunning();  
        return ResponseEntity.ok(Map.of(  
            "message", risultato,   
            "isRunning", inEsecuzione  
        ));  
    }  

    @PostMapping("/reset-bus")
    @Transactional 
    public ResponseEntity<?> resetStatoBus() {
        System.out.println("\n[DEBUG JAVA] INIZIO RESET TOTALE E RIENTRO IN DEPOSITO...");
        try {
            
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
            return ResponseEntity.internalServerError().body(Map.of("message", "Errore durante il reset: " + e.getMessage()));
        }
    }
}