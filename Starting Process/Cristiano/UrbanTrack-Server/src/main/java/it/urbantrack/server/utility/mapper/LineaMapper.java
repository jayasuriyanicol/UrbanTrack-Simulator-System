package it.urbantrack.server.utility.mapper;

import org.mapstruct.Mapper;

import it.urbantrack.server.dto.LineaDTO;
import it.urbantrack.server.entity.Linea;

@Mapper(uses = PercorsoLineaMapper.class)
public interface LineaMapper {
	public LineaDTO toDTO(Linea entity);

	public Linea toEntity(LineaDTO dto);
}
