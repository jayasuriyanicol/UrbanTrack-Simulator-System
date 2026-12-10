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
    
	private String nomeLinea;
	
	private String codiceLinea;

	@OneToMany(mappedBy = "linea", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordine ASC")
	private List<PercorsoLinea> percorso;
}