package it.urbantrack.server.entity;

import java.util.List;

import it.urbantrack.server.domain.*;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Fermata {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer idFermata;

	private String nomeFermata;
	private Latitudine latitudine;
	private Longitudine longitudine;

	@OneToMany(mappedBy = "idFermata")
	private List<PercorsoLinea> lineePercorrenti;

	@ManyToOne
	private Comune comuneAppartenenza;
}