package it.urbantrack.server.dto;

import it.urbantrack.server.domain.*;
import it.urbantrack.server.entity.Deposito;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class AnagraficaBusDTO extends RegistraBusDTO {
	private Integer idBus;
}
