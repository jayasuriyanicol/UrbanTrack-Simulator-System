package it.urbantrack.server.utility.mapper;

import org.mapstruct.Mapper;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper
public interface ComuneMapper {
	ComuneDTO toDTO(Comune comune);

	Comune toEntity(ComuneDTO comune);
}
