package it.urbantrack.server.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import it.urbantrack.server.service.SimulatoreService;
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

   
    @Data
    public static class StartSimulatoreRequest {
        private String busIds;
        private String percorsoFile;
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
        
        // *LINK: call the service to start the simulator and get the result message
        String risultato = simulatoreService.avviaSimulatore(busIds, percorsoFile);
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
}