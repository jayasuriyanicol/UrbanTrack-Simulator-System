package it.urbantrack.server.entity;

import it.urbantrack.server.domain.IntGZ;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "percorso_linea", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"id_linea", "ordine"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PercorsoLinea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idPercorsoLinea;

    @ManyToOne
    @JoinColumn(name = "id_linea")
    private Linea idLinea;

    @ManyToOne
    @JoinColumn(name = "id_fermata")
    private Fermata idFermata;

    @Column(nullable = false)
    private IntGZ ordine;
}