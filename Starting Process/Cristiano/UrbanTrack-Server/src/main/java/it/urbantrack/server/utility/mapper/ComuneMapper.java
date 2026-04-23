package it.urbantrack.server.utility.mapper;

import org.mapstruct.*;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper(uses = FermataMapper.class)
public interface ComuneMapper {
	ComuneDTO toDTO(Comune comune);

	@Mapping(target = "depositi", ignore = true)
	@Mapping(target = "fermate", ignore = true)
	Comune toEntity(ComuneNomeDTO comune);

	Comune toEntity(ComuneDTO comune);

	@AfterMapping
	default void collegaDepositiComune(@MappingTarget Comune comune) {
		if (comune.getDepositi() != null)
			for (Deposito dep : comune.getDepositi())
				dep.setComune(comune);
	}
}
