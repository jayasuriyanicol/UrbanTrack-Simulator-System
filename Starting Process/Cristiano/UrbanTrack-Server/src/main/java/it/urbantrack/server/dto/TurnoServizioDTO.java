package it.urbantrack.server.dto;


import java.time.LocalDateTime;

// TODO : Ancora da implementare la logica per prendere i turni futuri, al momento restituisce solo quelli attivi
public class TurnoServizioDTO {
    private LocalDateTime orarioInizio;
    private String codiceLinea;
    private String nomeLinea;

    
    public LocalDateTime getOrarioInizio() { return orarioInizio; }
    public void setOrarioInizio(LocalDateTime orarioInizio) { this.orarioInizio = orarioInizio; }

    public String getCodiceLinea() { return codiceLinea; }
    public void setCodiceLinea(String codiceLinea) { this.codiceLinea = codiceLinea; }

    public String getNomeLinea() { return nomeLinea; }
    public void setNomeLinea(String nomeLinea) { this.nomeLinea = nomeLinea; }
}
