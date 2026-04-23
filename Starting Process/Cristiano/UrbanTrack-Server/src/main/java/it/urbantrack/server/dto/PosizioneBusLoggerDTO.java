package it.urbantrack.server.dto;

import java.time.LocalDateTime;

import it.urbantrack.server.domain.*;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class PosizioneBusLoggerDTO extends PosizioneDTO {
	private LocalDateTime received;
	private RealGEZ velocitaMezzo;

	private StatoServizio statoServizio;
}
