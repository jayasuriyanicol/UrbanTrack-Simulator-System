package it.urbantrack.server.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Deposito {
	@Id
	private String nomeDeposito;

	@ManyToOne
	@JoinColumn(name = "comuneAppartenenza")
	@EqualsAndHashCode.Exclude
	private Comune comune;
}
