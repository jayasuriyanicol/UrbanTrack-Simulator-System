package it.urbantrack.server.utility.mapper;

import org.mapstruct.Mapper;

import it.urbantrack.server.dto.DepositoDTO;
import it.urbantrack.server.entity.Deposito;

@Mapper(uses = ComuneMapper.class)
public interface DepositoMapper {
	DepositoDTO toDTO(Deposito entity);

	Deposito toEntity(DepositoDTO dto);
}
