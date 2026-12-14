package it.urbantrack.server.service;

import java.util.List;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import it.urbantrack.server.domain.RealGEZ;
import it.urbantrack.server.domain.StatoMezzo;
import it.urbantrack.server.domain.StatoServizio;
import it.urbantrack.server.entity.Linea;
import it.urbantrack.server.entity.PosizioneBusLogger;
import it.urbantrack.server.repository.LineaRepository;
import it.urbantrack.server.repository.PosizioneBusLoggerRepository;
import it.urbantrack.server.utility.mapper.AnagraficaBusMapper;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CorsaAttivaService {

    private final LineaRepository lineaRepository;
    private final PosizioneBusLoggerRepository posizioneRepository;
    private final AnagraficaBusMapper busMapper;
    private final SimpMessagingTemplate socket;

    @Transactional
    public void assegnaPercorso(List<Integer> idBus, Integer idLinea) {
        Linea linea = lineaRepository.findById(idLinea)
                .orElseThrow(() -> new IllegalArgumentException("La linea selezionata non esiste."));

        List<PosizioneBusLogger> posizioni = idBus.stream()
                .map(id -> posizioneRepository.findByBus_IdBus(id)
                        .orElseThrow(() -> new IllegalArgumentException("Posizione non trovata per il bus " + id + ".")))
                .toList();
        posizioni.forEach(posizione -> posizione.setLineaAttiva(linea));
        posizioneRepository.flush();

        for (PosizioneBusLogger posizione : posizioni) {
            socket.convertAndSend("/info/bus/dettagli", busMapper.toDettagliDTO(posizione.getBus(), posizione));
        }
    }

    @Transactional
    public void assegnaPercorso(List<Integer> idBus, Integer idLinea, String percorsoFile) {
        assegnaPercorso(idBus, idLinea);
    }

    @Transactional
    public void rimuoviPercorso(List<Integer> idBus) {
        for (Integer id : idBus) {
            posizioneRepository.findByBus_IdBus(id).ifPresent(posizione -> {
                posizione.setLineaAttiva(null);
                posizione.setStatoServizio(StatoServizio.FUORI_SERVIZIO);
                posizione.getBus().setStato(StatoMezzo.FUORI_SERVIZIO);
                if (posizione.getVelocitaMezzo() != null) {
                    posizione.setVelocitaMezzo(new RealGEZ(0.0));
                }
            });
        }
        posizioneRepository.flush();
        for (Integer id : idBus) {
            posizioneRepository.findByBus_IdBus(id).ifPresent(posizione ->
                    socket.convertAndSend("/info/bus/dettagli", busMapper.toDettagliDTO(posizione.getBus(), posizione)));
        }
    }

    public record PosizioneSnapshot(Double latitudine, Double longitudine) {}

    public PosizioneSnapshot getPosizioneSnapshot(Integer idBus) {
        return posizioneRepository.findByBus_IdBus(idBus)
                .map(posizione -> new PosizioneSnapshot(
                        posizione.getLatitudine() != null ? posizione.getLatitudine().value() : null,
                        posizione.getLongitudine() != null ? posizione.getLongitudine().value() : null))
                .orElse(null);
    }

    public record CorsaPersistita(Integer idBus, Integer idLinea, String codiceLinea) {}

    @Transactional(readOnly = true)
    public List<CorsaPersistita> getCorsePersistite() {
        return posizioneRepository.findAll().stream()
                .filter(posizione -> posizione.getLineaAttiva() != null)
                .map(posizione -> new CorsaPersistita(
                        posizione.getBus().getIdBus(),
                        posizione.getLineaAttiva().getIdLinea(),
                        posizione.getLineaAttiva().getCodiceLinea()))
                .toList();
    }

}