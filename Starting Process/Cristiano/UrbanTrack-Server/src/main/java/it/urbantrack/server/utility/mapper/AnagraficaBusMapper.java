package it.urbantrack.server.utility.mapper;

import java.util.Collection;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper
public interface AnagraficaBusMapper {
	@Mapping(target = "idBus", ignore = true)
	@Mapping(target = "posizioneLogger", ignore = true)
	AnagraficaBus toEntity(RegistraBusDTO dto);

	@Mapping(target = "posizioneLogger", ignore = true)
	AnagraficaBus toEntity(AnagraficaBusDTO dto);

	Collection<AnagraficaBus> toEntity(Collection<AnagraficaBusDTO> dtos);

	AnagraficaBusDTO toDTO(AnagraficaBus entity);

	Collection<AnagraficaBusDTO> toDTO(Collection<AnagraficaBus> entities);

	@Mapping(target = "stato", source = "bus.stato")
	DettagliBusDTO toDettagliDTO(AnagraficaBus bus, PosizioneBusLogger posizione);
}
