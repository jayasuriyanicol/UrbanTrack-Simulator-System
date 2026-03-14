package it.urbantrack.server.entity;

import it.urbantrack.server.domain.*;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnagraficaBus {
	@Id
	private int idBus;

	private IdentificatoreAziendale matricolaBus;
	private String targa;
	private IntGZ annoImmatricolazione;
	private String modello;
	private IntGZ capienzaMassima;

	@Enumerated(EnumType.STRING)
	private statoMezzo stato;

	@ManyToOne
	@JoinColumn(name = "nomeDeposito")
	private Deposito depositoAppartenenza;
}
