package it.urbantrack.server.utility.mapper;

import java.util.Collection;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.entity.PosizioneBusLogger;

@Mapper
public interface PosizioneBusLoggerMapper {
	@Mapping(target = "bus", ignore = true)
	@Mapping(target = "idLog", ignore = true)
	public PosizioneBusLogger toEntity(PosizioneBusLoggerDTO dto);

	public PosizioneBusLoggerDTO toDTO(PosizioneBusLogger entity);

	public Collection<PosizioneBusLoggerDTO> toDTO(Collection<PosizioneBusLogger> entities);

	@Mapping(target = "bus", ignore = true)
	@Mapping(target = "idLog", ignore = true)
	public void update(PosizioneBusLoggerDTO dto, @MappingTarget PosizioneBusLogger entity);
}
