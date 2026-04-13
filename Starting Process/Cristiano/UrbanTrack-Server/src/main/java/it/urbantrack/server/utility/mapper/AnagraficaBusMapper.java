package it.urbantrack.server.utility.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper
public interface AnagraficaBusMapper {
	@Mapping(target = "idBus", ignore = true)
    AnagraficaBus toEntity(RegistraBusDTO dto);

	AnagraficaBus toEntity(AnagraficaBusDTO dto);

    AnagraficaBusDTO toDTO(AnagraficaBus entity);
}
