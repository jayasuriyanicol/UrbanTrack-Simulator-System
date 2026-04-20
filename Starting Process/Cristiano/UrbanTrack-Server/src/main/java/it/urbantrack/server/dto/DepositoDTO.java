package it.urbantrack.server.dto;

import java.util.List;

import it.urbantrack.server.entity.Comune;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class DepositoDTO extends DepositoNomeDTO {
	private ComuneNomeDTO comune;
}
