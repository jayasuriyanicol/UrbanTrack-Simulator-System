package it.urbantrack.server.utility.mapper;

import org.mapstruct.*;

import it.urbantrack.server.dto.TappaDTO;
import it.urbantrack.server.entity.PercorsoLinea;

@Mapper(
    componentModel = "spring",
    uses = {FermataMapper.class},
    injectionStrategy = InjectionStrategy.CONSTRUCTOR,
    unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface PercorsoLineaMapper {
	
	public TappaDTO toDTO(PercorsoLinea entity);

	@Mapping(target = "idPercorsoLinea", ignore = true)
	@Mapping(target = "linea", ignore = true)
	public PercorsoLinea toEntity(TappaDTO dto);
}