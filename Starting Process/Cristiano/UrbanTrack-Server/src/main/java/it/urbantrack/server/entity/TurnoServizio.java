package it.urbantrack.server.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "turni_servizio")
public class TurnoServizio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_turno")
    private Integer idTurno;

    // Molti turni possono essere assegnati allo stesso bus
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_bus", nullable = false)
    private AnagraficaBus bus;

    // Molti turni possono coprire la stessa linea
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_linea", nullable = false)
    private Linea linea;

    @Column(name = "orario_inizio", nullable = false)
    private LocalDateTime orarioInizio;

    // Getter e Setter
    public Integer getIdTurno() { return idTurno; }
    public void setIdTurno(Integer idTurno) { this.idTurno = idTurno; }

    public AnagraficaBus getBus() { return bus; }
    public void setBus(AnagraficaBus bus) { this.bus = bus; }

    public Linea getLinea() { return linea; }
    public void setLinea(Linea linea) { this.linea = linea; }

    public LocalDateTime getOrarioInizio() { return orarioInizio; }
    public void setOrarioInizio(LocalDateTime orarioInizio) { this.orarioInizio = orarioInizio; }
}