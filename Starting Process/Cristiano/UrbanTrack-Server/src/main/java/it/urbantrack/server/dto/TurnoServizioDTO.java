package it.urbantrack.server.dto;

import java.time.LocalDateTime;
import java.util.List; // 👈 Aggiungi questo import

public class TurnoServizioDTO {
    
    private Integer idTurno;
    private Integer idLinea;
    private LocalDateTime oraInizio;
    private LocalDateTime oraFine;
    private String codiceLinea;
    private String nomeLinea;
    private List<FermataDTO> fermate; 
    private Boolean avviato;

    public Integer getIdTurno() { return idTurno; }
    public void setIdTurno(Integer idTurno) { this.idTurno = idTurno; }

    public Integer getIdLinea() { return idLinea; }
    public void setIdLinea(Integer idLinea) { this.idLinea = idLinea; }

    public LocalDateTime getOraInizio() { return oraInizio; }
    public void setOraInizio(LocalDateTime oraInizio) { this.oraInizio = oraInizio; }

    public LocalDateTime getOraFine() { return oraFine; }
    public void setOraFine(LocalDateTime oraFine) { this.oraFine = oraFine; }

    public String getCodiceLinea() { return codiceLinea; }
    public void setCodiceLinea(String codiceLinea) { this.codiceLinea = codiceLinea; }

    public String getNomeLinea() { return nomeLinea; }
    public void setNomeLinea(String nomeLinea) { this.nomeLinea = nomeLinea; }

    
    public List<FermataDTO> getFermate() { return fermate; }
    public void setFermate(List<FermataDTO> fermate) { this.fermate = fermate; }

    public Boolean getAvviato() { return avviato; }
    public void setAvviato(Boolean avviato) { this.avviato = avviato; }
}