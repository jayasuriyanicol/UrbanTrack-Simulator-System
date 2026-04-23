package it.urbantrack.server.utility.mapper;

import org.mapstruct.*;

import it.urbantrack.server.dto.TappaDTO;
import it.urbantrack.server.entity.PercorsoLinea;

@Mapper(uses = FermataMapper.class)
public interface PercorsoLineaMapper {
	public TappaDTO toDTO(PercorsoLinea entity);

	@Mapping(target = "idPercorsoLinea", ignore = true)
	@Mapping(target = "linea", ignore = true)
	public PercorsoLinea toEntity(TappaDTO dto);
}
