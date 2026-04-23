package it.urbantrack.server.dto;

import it.urbantrack.server.domain.IntGZ;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TappaDTO {
	private IntGZ ordine;
	private FermataDTO fermata;
}
