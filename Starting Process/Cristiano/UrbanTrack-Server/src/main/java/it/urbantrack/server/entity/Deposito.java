package it.urbantrack.server.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@IdClass(DepositoId.class)
public class Deposito {
	@Id
	private String nomeDeposito;

	@ManyToOne
	@JoinColumn(name = "comuneAppartenenza")
	@EqualsAndHashCode.Exclude
	@Id
	private Comune comune;
}
