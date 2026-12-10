package it.urbantrack.server.dto;

import java.util.List;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ComuneDTO {
	private String nomeComune;

	private List<String> depositi;

	private List<FermataDTO> fermate;
}
