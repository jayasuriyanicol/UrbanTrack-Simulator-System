package it.urbantrack.server.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TappaDTO {
	private Integer ordine;
	private FermataDTO fermata;
}
