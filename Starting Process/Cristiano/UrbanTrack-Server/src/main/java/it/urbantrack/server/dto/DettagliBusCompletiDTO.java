package it.urbantrack.server.dto;


import java.util.List;

// ? Questo DTO che unisce le info di DettagliBusDTO (anagrafica + posizione attuale) con i prossimi turni di servizio
// ! Infatti viene utilizzato per la generazione della card dei dettagli avanzati del bus (/ bus/{id}/dettagli)
public class DettagliBusCompletiDTO {
    private DettagliBusDTO infoBus; 

    // TODO: In implementazione ...
    private List<TurnoServizioDTO> programmazioneProssimeOre;

    // Getter e Setter
    public DettagliBusDTO getInfoBus() { return infoBus; }
    public void setInfoBus(DettagliBusDTO infoBus) { this.infoBus = infoBus; }

    public List<TurnoServizioDTO> getProgrammazioneProssimeOre() { return programmazioneProssimeOre; }
    public void setProgrammazioneProssimeOre(List<TurnoServizioDTO> programmazioneProssimeOre) { this.programmazioneProssimeOre = programmazioneProssimeOre; }
}


    

