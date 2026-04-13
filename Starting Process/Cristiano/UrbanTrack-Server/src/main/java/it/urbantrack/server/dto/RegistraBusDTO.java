package it.urbantrack.server.dto;

import it.urbantrack.server.domain.*;
import it.urbantrack.server.entity.Deposito;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegistraBusDTO {
	private IdentificatoreAziendale matricolaBus;
	private String targa;
	private IntGZ annoImmatricolazione;
	private String modello;
	private IntGZ capienzaMassima;

	private StatoMezzo stato;

	private Deposito depositoAppartenenza;
}
