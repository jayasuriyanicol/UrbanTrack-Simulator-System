package it.urbantrack.server.utility.mapper;

import java.util.Collection;

import org.mapstruct.*;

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

	@Mapping(target = "idBus", source = "anagraficaBusEntity.idBus")
    @Mapping(target = "latitudine", source = "anagraficaBusEntity.posizioneLogger.latitudine")
    @Mapping(target = "longitudine", source = "anagraficaBusEntity.posizioneLogger.longitudine")
    @Mapping(target = "received", source = "anagraficaBusEntity.posizioneLogger.received")
    @Mapping(target = "velocitaMezzo", source = "anagraficaBusEntity.posizioneLogger.velocitaMezzo")
    @Mapping(target = "statoServizio", source = "anagraficaBusEntity.posizioneLogger.statoServizio")
	public MonitoraggioBusDTO toMonitoraggioDTO(AnagraficaBus anagraficaBusEntity);

	public Collection<MonitoraggioBusDTO> toMonitoraggioDTO(Collection<AnagraficaBus> anagraficaBusEntities);

	@Mapping(target = "stato", source = "bus.stato")
	DettagliBusDTO toDettagliDTO(AnagraficaBus bus, PosizioneBusLogger posizione);

	@AfterMapping
	default void creaLoggerDefault(RegistraBusDTO dto, @MappingTarget AnagraficaBus busCollegato) {
	    PosizioneBusLogger loggerIniziale = PosizioneBusLogger.createDefault(busCollegato);
	    busCollegato.setPosizioneLogger(loggerIniziale);
	}
}
