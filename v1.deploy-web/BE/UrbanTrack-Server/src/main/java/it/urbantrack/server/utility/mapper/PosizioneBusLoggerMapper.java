package it.urbantrack.server.utility.mapper;

import java.util.Collection;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.InjectionStrategy;
import org.mapstruct.ReportingPolicy;

import it.urbantrack.server.dto.PosizioneBusLoggerDTO;
import it.urbantrack.server.entity.PosizioneBusLogger;

@Mapper(
    componentModel = "spring",
    injectionStrategy = InjectionStrategy.CONSTRUCTOR,
    unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface PosizioneBusLoggerMapper {
	
	@Mapping(target = "bus", ignore = true)
	@Mapping(target = "idLog", ignore = true)
	@Mapping(target = "lineaAttiva", ignore = true)
	public PosizioneBusLogger toEntity(PosizioneBusLoggerDTO dto);

	@Mapping(target = "idLineaAttiva", source = "lineaAttiva.idLinea")
	@Mapping(target = "codiceLineaAttiva", source = "lineaAttiva.codiceLinea")
	@Mapping(target = "nomeLineaAttiva", source = "lineaAttiva.nomeLinea")
	public PosizioneBusLoggerDTO toDTO(PosizioneBusLogger entity);

	public Collection<PosizioneBusLoggerDTO> toDTO(Collection<PosizioneBusLogger> entities);

	@Mapping(target = "bus", ignore = true)
	@Mapping(target = "idLog", ignore = true)
	@Mapping(target = "lineaAttiva", ignore = true)
	public void update(PosizioneBusLoggerDTO dto, @MappingTarget PosizioneBusLogger entity);
}