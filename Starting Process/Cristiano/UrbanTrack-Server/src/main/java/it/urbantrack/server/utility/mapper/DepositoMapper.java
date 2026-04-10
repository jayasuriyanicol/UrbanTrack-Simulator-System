package it.urbantrack.server.utility.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper(uses = ComuneMapper.class)
public interface DepositoMapper {
	DepositoDTO toDTO(Deposito entity);

	Deposito toEntity(DepositoDTO dto);

	@Mapping(target = "nomeDeposito", source = "depDto.nomeDeposito")
    @Mapping(target = "comune.nomeComune", source = "comDto.nomeComune")
    Deposito toEntity(DepositoNomeDTO depDto, ComuneNomeDTO comDto);
}
