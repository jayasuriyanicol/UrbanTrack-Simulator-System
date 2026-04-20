package it.urbantrack.server.dto;

import java.time.LocalDateTime;

import it.urbantrack.server.domain.IntGEZ;
import it.urbantrack.server.domain.Latitudine;
import it.urbantrack.server.domain.Longitudine;
import it.urbantrack.server.domain.StatoServizio;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PosizioneBusLoggerDTO {
	private Latitudine latitudine;
	private Longitudine longitudine;
	private LocalDateTime received;
	private IntGEZ velocitaMezzo;

	private StatoServizio stato;
}
