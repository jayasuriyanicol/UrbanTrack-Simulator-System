package it.urbantrack.server.utility.mapper;

import java.util.Collection;

import org.mapstruct.*;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper(componentModel = "spring", uses = DepositoMapper.class)
public interface AnagraficaBusMapper {
	@Mapping(target = "idBus", ignore = true)
	@Mapping(target = "posizioneLogger", ignore = true)
	AnagraficaBus toEntity(RegistraBusDTO dto);

	@Mapping(target = "posizioneLogger", ignore = true)
	AnagraficaBus toEntity(AnagraficaBusDTO dto);

	Collection<AnagraficaBus> toEntity(Collection<AnagraficaBusDTO> dtos);

	AnagraficaBusDTO toDTO(AnagraficaBus entity);

	Collection<AnagraficaBusDTO> toDTO(Collection<AnagraficaBus> entities);

	@Mapping(target = ".", source = "posizioneLogger")
	public MonitoraggioBusDTO toMonitoraggioDTO(AnagraficaBus anagraficaBusEntity);

	public Collection<MonitoraggioBusDTO> toMonitoraggioDTO(Collection<AnagraficaBus> anagraficaBusEntities);

	@Mapping(target = "stato", source = "bus.stato")
	DettagliBusDTO toDettagliDTO(AnagraficaBus bus, PosizioneBusLogger posizione);

	@Mapping(target = "posizione", source = "bus.posizioneLogger")
	@Mapping(target = "stato", source = "bus.stato")
	DettagliBusDTO toDettagliDTO(AnagraficaBus bus);

    Collection<DettagliBusDTO> toDettagliDTO(Collection<AnagraficaBus> entities);

	@AfterMapping
	default void creaLoggerDefault(RegistraBusDTO dto, @MappingTarget AnagraficaBus busCollegato) {
	    PosizioneBusLogger loggerIniziale = PosizioneBusLogger.createDefault(busCollegato);
	    busCollegato.setPosizioneLogger(loggerIniziale);
	}
}
