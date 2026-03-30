package it.urbantrack.server.entity;

import java.util.List;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Linea {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer idLinea;

	private String codiceLinea;

	@ManyToOne
	@JoinColumn(name = "partenza")
	private Fermata partenza;

	@OneToMany(mappedBy = "idLinea", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordine ASC")
	private List<PercorsoLinea> percorsoTappe;

	@ManyToOne
	@JoinColumn(name = "arrivo")
	private Fermata arrivo;
}