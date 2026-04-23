package it.urbantrack.server.dto;

import java.util.List;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegistraLineaDTO {
	private String codiceLinea;

	private List<Integer> idFermate;
}
