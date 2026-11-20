package it.urbantrack.server.utility.mapper;

import java.util.Collection;

import org.mapstruct.Mapper;

import it.urbantrack.server.dto.LineaDTO;
import it.urbantrack.server.entity.Linea;

@Mapper(uses = PercorsoLineaMapper.class)
public interface LineaMapper {
	public LineaDTO toDTO(Linea entity);

	public Collection<LineaDTO> toDTO(Collection<Linea> entities);

	public Linea toEntity(LineaDTO dto);
}
