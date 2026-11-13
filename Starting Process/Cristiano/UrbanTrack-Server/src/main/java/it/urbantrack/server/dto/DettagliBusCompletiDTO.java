package it.urbantrack.server.dto;


import java.util.List;

// *DTO that merge details of anagrafica and position, for generation of details card.
public class DettagliBusCompletiDTO {
    private DettagliBusDTO infoBus;

    private List<TurnoServizioDTO> programmazioneProssimeOre;

    // Getters and Setters
    public DettagliBusDTO getInfoBus() { return infoBus; }
    public void setInfoBus(DettagliBusDTO infoBus) { this.infoBus = infoBus; }

    public List<TurnoServizioDTO> getProgrammazioneProssimeOre() { return programmazioneProssimeOre; }
    public void setProgrammazioneProssimeOre(List<TurnoServizioDTO> programmazioneProssimeOre) { this.programmazioneProssimeOre = programmazioneProssimeOre; }
}


    

