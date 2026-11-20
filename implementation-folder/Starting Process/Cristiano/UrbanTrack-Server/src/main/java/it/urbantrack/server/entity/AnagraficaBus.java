package it.urbantrack.server.entity;

import it.urbantrack.server.domain.*;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnagraficaBus {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer idBus;

	private IdentificatoreAziendale matricolaBus;

	@Column(unique = true)
	private String targa;

	private IntGZ annoImmatricolazione;
	private String modello;
	private IntGZ capienzaMassima;

	@Enumerated(EnumType.STRING)
	private StatoMezzo stato;

	@ManyToOne
	@JoinColumns({
	    @JoinColumn(name = "nome_deposito_appartenenza", referencedColumnName = "nomeDeposito"),
	    @JoinColumn(name = "comune_deposito", referencedColumnName = "comuneAppartenenza")
	})
	@org.hibernate.annotations.OnDelete(action = org.hibernate.annotations.OnDeleteAction.CASCADE)
	private Deposito depositoAppartenenza;

	@OneToOne(mappedBy = "bus", cascade = CascadeType.ALL, orphanRemoval = true)
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private PosizioneBusLogger posizioneLogger;
}
