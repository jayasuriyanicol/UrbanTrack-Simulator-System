package it.urbantrack.server.utility.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper
public interface DepositoMapper {
	@Mapping(target = "comune", source = "entity.comune.nomeComune")
	DepositoDTO toDTO(Deposito entity);

	@Mapping(target = "comune.nomeComune", source = "dto.comune")
	@Mapping(target = "comune.depositi", ignore = true)
	@Mapping(target = "comune.fermate", ignore = true)
	Deposito toEntity(DepositoDTO dto);

	@Mapping(target = "nomeDeposito", source = "depDto.nomeDeposito") // TODO eliminare
	@Mapping(target = "comune.nomeComune", source = "comDto.nomeComune")
	Deposito toEntity(DepositoNomeDTO depDto, ComuneNomeDTO comDto);
}
