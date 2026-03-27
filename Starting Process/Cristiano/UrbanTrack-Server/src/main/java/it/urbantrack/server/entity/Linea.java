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

	@ManyToMany
	@JoinTable(name = "linea_fermate", joinColumns = @JoinColumn(name = "id_linea"), inverseJoinColumns = @JoinColumn(name = "id_fermata"))
	private List<Fermata> percorsoFermate;

	@ManyToOne
	@JoinColumn(name = "arrivo")
	private Fermata arrivo;
}