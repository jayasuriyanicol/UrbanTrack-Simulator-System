package it.urbantrack.server.entity;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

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
	private Integer idLinea;

	private String nomeLinea;
	private Latitudine latitudine;
	private Longitudine longitudine;

	@OneToMany(mappedBy = "partenza")
	@ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Linea> lineePartenza;

	@ManyToMany(mappedBy = "percorsoFermate")
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	@JsonIgnoreProperties("percorsoFermate")
	private List<Linea> lineePercorrenti;

	@OneToMany(mappedBy = "arrivo")
	@ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Linea> lineeArrivo;
}