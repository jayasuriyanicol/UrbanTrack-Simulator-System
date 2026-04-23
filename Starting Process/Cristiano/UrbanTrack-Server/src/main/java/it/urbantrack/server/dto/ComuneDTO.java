package it.urbantrack.server.dto;

import java.util.List;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class ComuneDTO extends ComuneNomeDTO {
	private List<DepositoNomeDTO> depositi;

	private List<FermataDTO> fermate;
}
