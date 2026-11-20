package it.urbantrack.server.utility.mapper;

import java.util.Collection;
import java.util.List;

import org.mapstruct.*;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.*;

@Mapper(
    componentModel = "spring",
    uses = {DepositoMapper.class},
    injectionStrategy = InjectionStrategy.CONSTRUCTOR,
    unmappedTargetPolicy = ReportingPolicy.IGNORE
)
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
	@Mapping(target = "posizione.idLineaAttiva", source = "posizione.lineaAttiva.idLinea")
	@Mapping(target = "posizione.codiceLineaAttiva", source = "posizione.lineaAttiva.codiceLinea")
	@Mapping(target = "posizione.nomeLineaAttiva", source = "posizione.lineaAttiva.nomeLinea")
	DettagliBusDTO toDettagliDTO(AnagraficaBus bus, PosizioneBusLogger posizione);

	@Mapping(target = "posizione", source = "bus.posizioneLogger")
	@Mapping(target = "stato", source = "bus.stato")
	@Mapping(target = "posizione.idLineaAttiva", source = "bus.posizioneLogger.lineaAttiva.idLinea")
	@Mapping(target = "posizione.codiceLineaAttiva", source = "bus.posizioneLogger.lineaAttiva.codiceLinea")
	@Mapping(target = "posizione.nomeLineaAttiva", source = "bus.posizioneLogger.lineaAttiva.nomeLinea")
	DettagliBusDTO toDettagliDTO(AnagraficaBus bus);

	Collection<DettagliBusDTO> toDettagliDTO(Collection<AnagraficaBus> entities);

	@AfterMapping
	default void creaLoggerDefault(RegistraBusDTO dto, @MappingTarget AnagraficaBus busCollegato) {
	    PosizioneBusLogger loggerIniziale = PosizioneBusLogger.createDefault(busCollegato);
	    busCollegato.setPosizioneLogger(loggerIniziale);
	}

	
	@Mapping(target = "infoBus", source = "bus")
	@Mapping(target = "programmazioneProssimeOre", source = "turni")
	DettagliBusCompletiDTO toDettagliCompletiDTO(AnagraficaBus bus, List<TurnoServizio> turni);

	
	@Mapping(target = "codiceLinea", source = "linea.codiceLinea")
	@Mapping(target = "nomeLinea", source = "linea.nomeLinea")
	@Mapping(target = "idLinea", source = "linea.idLinea")
	@Mapping(target = "fermate", ignore = true) 
	TurnoServizioDTO toTurnoDTO(TurnoServizio entity);

	List<TurnoServizioDTO> toTurniDTOList(List<TurnoServizio> entities);
}