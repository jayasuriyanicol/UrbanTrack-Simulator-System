package it.urbantrack.server.utility.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import it.urbantrack.server.dto.FermataDTO;
import it.urbantrack.server.entity.Fermata;

@Mapper(uses = ComuneMapper.class)
public interface FermataMapper {
	public FermataDTO toDTO(Fermata entity);

	@Mapping(target = "lineePercorrenti", ignore = true)
	public Fermata toEntity(FermataDTO dto);
}
