package it.urbantrack.server.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "turni_servizio")
public class TurnoServizio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_turno")
    private Integer idTurno;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_bus", nullable = false)
    private AnagraficaBus bus;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_linea", nullable = false)
    private Linea linea;

    @Column(name = "data_turno", nullable = false)
    private LocalDate dataTurno;

    @Column(name = "ora_inizio", nullable = false)
    private LocalDateTime oraInizio;

    @Column(name = "ora_fine", nullable = false)
    private LocalDateTime oraFine;

    @Column(name = "avviato")
    private Boolean avviato = false;

    public Integer getIdTurno() { return idTurno; }
    public void setIdTurno(Integer idTurno) { this.idTurno = idTurno; }

    public AnagraficaBus getBus() { return bus; }
    public void setBus(AnagraficaBus bus) { this.bus = bus; }

    public Linea getLinea() { return linea; }
    public void setLinea(Linea linea) { this.linea = linea; }

    public LocalDate getDataTurno() { return dataTurno; }
    public void setDataTurno(LocalDate dataTurno) { this.dataTurno = dataTurno; }

    public LocalDateTime getOraInizio() { return oraInizio; }
    public void setOraInizio(LocalDateTime oraInizio) { this.oraInizio = oraInizio; }

    public LocalDateTime getOraFine() { return oraFine; }
    public void setOraFine(LocalDateTime oraFine) { this.oraFine = oraFine; }

    public Boolean getAvviato() { return avviato; }
    public void setAvviato(Boolean avviato) { this.avviato = avviato; }
}