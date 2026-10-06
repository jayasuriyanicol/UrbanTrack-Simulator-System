package it.urbantrack.server.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class DettagliBusDTO extends AnagraficaBusDTO {
	private PosizioneBusLoggerDTO posizione;
}
