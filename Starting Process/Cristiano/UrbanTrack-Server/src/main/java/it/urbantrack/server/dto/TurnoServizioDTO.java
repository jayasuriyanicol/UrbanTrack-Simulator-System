package it.urbantrack.server.dto;

import java.time.LocalDateTime;

public class TurnoServizioDTO {
    
    private Integer idTurno;
    private LocalDateTime oraInizio;
    private LocalDateTime oraFine;
    private String codiceLinea;
    private String nomeLinea;


    public Integer getIdTurno() { return idTurno; }
    public void setIdTurno(Integer idTurno) { this.idTurno = idTurno; }

    public LocalDateTime getOraInizio() { return oraInizio; }
    public void setOraInizio(LocalDateTime OraInizio) { this.oraInizio = OraInizio; }

    public LocalDateTime getOraFine() { return oraFine; }
    public void setOraFine(LocalDateTime oraFine) { this.oraFine = oraFine; }

    public String getCodiceLinea() { return codiceLinea; }
    public void setCodiceLinea(String codiceLinea) { this.codiceLinea = codiceLinea; }

    public String getNomeLinea() { return nomeLinea; }
    public void setNomeLinea(String nomeLinea) { this.nomeLinea = nomeLinea; }
}