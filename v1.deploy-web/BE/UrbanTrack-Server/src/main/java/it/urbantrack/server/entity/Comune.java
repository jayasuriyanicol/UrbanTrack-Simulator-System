package it.urbantrack.server.entity;

import java.util.List;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Comune {
	@Id
	private String nomeComune;

	@OneToMany(mappedBy = "comune", cascade	= CascadeType.ALL, orphanRemoval = true)
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private List<Deposito> depositi;

	@OneToMany(mappedBy = "comuneAppartenenza", cascade = CascadeType.REMOVE)
	private List<Fermata> fermate;
}
