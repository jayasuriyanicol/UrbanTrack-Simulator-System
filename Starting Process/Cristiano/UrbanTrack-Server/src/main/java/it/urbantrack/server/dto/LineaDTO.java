package it.urbantrack.server.dto;

import java.util.List;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LineaDTO {
	private Integer idLinea;

	private String codiceLinea;

	private List<TappaDTO> percorso;
}
