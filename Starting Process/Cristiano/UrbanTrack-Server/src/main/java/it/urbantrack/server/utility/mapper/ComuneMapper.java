package it.urbantrack.server.utility.mapper;

import org.mapstruct.*;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper(componentModel = "spring", uses = FermataMapper.class)
public interface ComuneMapper {
	ComuneDTO toDTO(Comune comune);

	@Mapping(target = "depositi", ignore = true)
	@Mapping(target = "fermate", ignore = true)
	Comune toEntity(ComuneNomeDTO comune);

	Comune toEntity(ComuneDTO comune);

	default String depositoToString(Deposito deposito) {
		if (deposito == null)
			return null;
		return  deposito.getNomeDeposito();
	}

	default Deposito stringToDeposito(String nomeDeposito) {
		if (nomeDeposito == null)
			return null;

		Deposito deposito = new Deposito();
		deposito.setNomeDeposito(nomeDeposito);

		return deposito;
	}

	@AfterMapping
	default void collegaDepositiComune(@MappingTarget Comune comune) {
		if (comune.getDepositi() != null)
			for (Deposito dep : comune.getDepositi())
				dep.setComune(comune);
	}
}
