package it.urbantrack.server.service;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import it.urbantrack.server.dto.DettagliBusDTO;
import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.entity.Linea;
import it.urbantrack.server.entity.PosizioneBusLogger;
import it.urbantrack.server.repository.LineaRepository;
import it.urbantrack.server.repository.PosizioneBusLoggerRepository;
import it.urbantrack.server.utility.mapper.AnagraficaBusMapper;

class CorsaAttivaServiceTest {

    @Test
    void assegnaLaLineaAlBusAttivoETrasmetteIlDettaglioAggiornato() {
        LineaRepository lineaRepository = mock(LineaRepository.class);
        PosizioneBusLoggerRepository posizioneRepository = mock(PosizioneBusLoggerRepository.class);
        AnagraficaBusMapper busMapper = mock(AnagraficaBusMapper.class);
        SimpMessagingTemplate socket = mock(SimpMessagingTemplate.class);
        CorsaAttivaService service = new CorsaAttivaService(
                lineaRepository, posizioneRepository, busMapper, socket);

        Linea linea = new Linea();
        AnagraficaBus bus = new AnagraficaBus();
        PosizioneBusLogger posizione = new PosizioneBusLogger();
        posizione.setBus(bus);
        DettagliBusDTO dettagli = new DettagliBusDTO();

        when(lineaRepository.findById(4)).thenReturn(Optional.of(linea));
        when(posizioneRepository.findByBus_IdBus(12)).thenReturn(Optional.of(posizione));
        when(busMapper.toDettagliDTO(bus, posizione)).thenReturn(dettagli);

        service.assegnaPercorso(List.of(12), 4);

        assertSame(linea, posizione.getLineaAttiva());
        verify(posizioneRepository).flush();
        verify(socket).convertAndSend("/info/bus/dettagli", dettagli);
    }

    @Test
    void rimuoveLaLineaDalBusQuandoLaCorsaVieneArrestata() {
        LineaRepository lineaRepository = mock(LineaRepository.class);
        PosizioneBusLoggerRepository posizioneRepository = mock(PosizioneBusLoggerRepository.class);
        AnagraficaBusMapper busMapper = mock(AnagraficaBusMapper.class);
        SimpMessagingTemplate socket = mock(SimpMessagingTemplate.class);
        CorsaAttivaService service = new CorsaAttivaService(
                lineaRepository, posizioneRepository, busMapper, socket);

        AnagraficaBus bus = new AnagraficaBus();
        PosizioneBusLogger posizione = new PosizioneBusLogger();
        posizione.setBus(bus);
        posizione.setLineaAttiva(new Linea());
        when(posizioneRepository.findByBus_IdBus(12)).thenReturn(Optional.of(posizione));
        when(busMapper.toDettagliDTO(bus, posizione)).thenReturn(new DettagliBusDTO());

        service.rimuoviPercorso(List.of(12));

        org.junit.jupiter.api.Assertions.assertNull(posizione.getLineaAttiva());
        verify(posizioneRepository).flush();
        verify(socket).convertAndSend(eq("/info/bus/dettagli"), any(DettagliBusDTO.class));
    }
}
