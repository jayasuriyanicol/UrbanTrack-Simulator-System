package it.urbantrack.server.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class NuovoTurnoRequest {
    private Integer idBus;
    private Integer idLinea;
    private LocalDate dataTurno;
    private LocalDateTime oraInizio;
    private LocalDateTime oraFine; 

  
    public Integer getIdBus() { return idBus; }
    public void setIdBus(Integer idBus) { this.idBus = idBus; }

    public Integer getIdLinea() { return idLinea; }
    public void setIdLinea(Integer idLinea) { this.idLinea = idLinea; }

    public LocalDate getDataTurno() { return dataTurno; }
    public void setDataTurno(LocalDate dataTurno) { this.dataTurno = dataTurno; }

    public LocalDateTime getOraInizio() { return oraInizio; }
    public void setOraInizio(LocalDateTime oraInizio) { this.oraInizio = oraInizio; }

    public LocalDateTime getOraFine() { return oraFine; }
    public void setOraFine(LocalDateTime oraFine) { this.oraFine = oraFine; }
}