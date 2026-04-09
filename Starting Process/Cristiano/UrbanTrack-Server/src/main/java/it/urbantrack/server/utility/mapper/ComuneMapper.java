package it.urbantrack.server.utility.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper
public interface ComuneMapper {
	ComuneDTO toDTO(Comune comune);

	@Mapping(target = "depositi", ignore = true)
	Comune toEntity(ComuneDTO comune);
}
