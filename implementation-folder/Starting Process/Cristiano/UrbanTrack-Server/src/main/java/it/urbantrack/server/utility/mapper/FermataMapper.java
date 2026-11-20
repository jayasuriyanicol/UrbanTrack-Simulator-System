package it.urbantrack.server.utility.mapper;

import java.util.Collection;

import org.mapstruct.*;

import it.urbantrack.server.dto.FermataDTO;
import it.urbantrack.server.dto.RegistraFermataDTO;
import it.urbantrack.server.entity.Fermata;

@Mapper(uses = ComuneMapper.class)
public interface FermataMapper {
	@Mapping(target = "comuneAppartenenza", source = "entity.comuneAppartenenza.nomeComune")
	public FermataDTO toDTO(Fermata entity);

	public Collection<FermataDTO> toDTO(Collection<Fermata> entities);

	@Mapping(target = "comuneAppartenenza", ignore = true)
	@Mapping(target = "lineePercorrenti", ignore = true)
	public Fermata toEntity(FermataDTO dto);

	@Mapping(target = "comuneAppartenenza", ignore = true)
	@Mapping(target = "idFermata", ignore = true)
	@Mapping(target = "lineePercorrenti", ignore = true)
	public Fermata toEntity(RegistraFermataDTO dto);
}
