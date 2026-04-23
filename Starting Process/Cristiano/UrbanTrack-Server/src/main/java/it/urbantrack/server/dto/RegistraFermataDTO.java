package it.urbantrack.server.dto;

import it.urbantrack.server.domain.Latitudine;
import it.urbantrack.server.domain.Longitudine;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegistraFermataDTO {
	private String nomeFermata;
	private Latitudine latitudine;
	private Longitudine longitudine;
	private ComuneNomeDTO comuneAppartenenza;
}
