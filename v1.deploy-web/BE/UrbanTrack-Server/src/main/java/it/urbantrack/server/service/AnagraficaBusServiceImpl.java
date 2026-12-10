package it.urbantrack.server.service;


import java.util.Collection;
import java.util.List;
import java.util.ArrayList;
import java.util.Locale;
import java.time.LocalDateTime;


import org.springframework.context.MessageSource;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.entity.Deposito;
import it.urbantrack.server.entity.PosizioneBusLogger;
import it.urbantrack.server.entity.TurnoServizio;
import it.urbantrack.server.exception.ConflictException;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.repository.TurnoServizioRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.AnagraficaBusMapper;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class AnagraficaBusServiceImpl implements AnagraficaBusService {

    private final TurnoServizioRepository repoTurni;

  
    private final EntityFinder find;


    private final AnagraficaBusRepository repoBus;
    
    private final AnagraficaBusMapper mapper;


    private final MessageSource messageSource;

    @PersistenceContext
    private EntityManager entityManager; 

    @Override
    public AnagraficaBusDTO registraBus(RegistraBusDTO nuovoBus) {
        Deposito depositoBus = find.depositoOrThrow(nuovoBus.getDepositoAppartenenza().getComune(),
                nuovoBus.getDepositoAppartenenza().getNomeDeposito());

        if (repoBus.existsByTarga(nuovoBus.getTarga()))
            throw new ConflictException(messageSource.getMessage("error.bus.conflict_targa",
                    new Object[] { nuovoBus.getTarga() }, Locale.ITALIAN));

        AnagraficaBus toSave = mapper.toEntity(nuovoBus);
        toSave.setDepositoAppartenenza(depositoBus);

        AnagraficaBus saved = repoBus.save(toSave);

        return mapper.toDTO(saved);
    }

    @Override
    public DettagliBusDTO cercaBus(Integer idBus) {
        return mapper.toDettagliDTO(
                find.busOrThrow(idBus),
                find.posizioneOrThrow(idBus)
            );
    }

    @Override
    public Collection<DettagliBusDTO> cercaBusDelDeposito(String nomeDeposito) {
        if (nomeDeposito == null)
            return mapper.toDettagliDTO(repoBus.findAll());
        return mapper.toDettagliDTO(repoBus.findAll().stream()
                .filter(((bus) -> bus.getDepositoAppartenenza().getNomeDeposito().equals(nomeDeposito))).toList());
    }

    @Override
    public AnagraficaBusDTO eliminaBus(Integer idBus) {
        AnagraficaBusDTO deleted = mapper.toDTO(find.busOrThrow(idBus));

        repoBus.deleteById(idBus);
        return deleted;
    }

    @Override
    public Collection<MonitoraggioBusDTO> cercaTutteLePosizioni() {
        return mapper.toMonitoraggioDTO(repoBus.findAll());
    }

    @Override
    public DettagliBusCompletiDTO cercaDettagliAvanzatiBus(Integer idBus) {
        
        AnagraficaBus bus = find.busOrThrow(idBus);
        
       
        LocalDateTime oraAttuale = LocalDateTime.now();
        List<TurnoServizio> turniFuturi = repoTurni.findProgrammazioneProssimeOre(
            idBus,
            oraAttuale,
            oraAttuale.plusDays(2)
        );
        
        
        DettagliBusCompletiDTO dettagliCompleti = new DettagliBusCompletiDTO();
        dettagliCompleti.setInfoBus(mapper.toDettagliDTO(bus));
        
        
        List<TurnoServizioDTO> turniMappati = mapper.toTurniDTOList(turniFuturi);
        dettagliCompleti.setProgrammazioneProssimeOre(turniMappati);
        
       
        if (!turniMappati.isEmpty() && !turniFuturi.isEmpty()) {
            TurnoServizioDTO turnoDTO = turniMappati.get(0);
            TurnoServizio turnoEntity = turniFuturi.get(0);
            
            if (turnoEntity.getLinea() != null) {
                String codiceLinea = turnoEntity.getLinea().getCodiceLinea();
                
        try {
                    
                    String hql = "SELECT f FROM Linea l JOIN l.percorso pl JOIN pl.fermata f WHERE l.codiceLinea = :codice";
                    List<it.urbantrack.server.entity.Fermata> fermateRealiDB = entityManager.createQuery(hql, it.urbantrack.server.entity.Fermata.class)
                            .setParameter("codice", codiceLinea)
                            .getResultList();
                    
                    List<FermataDTO> listaFermateDTO = new ArrayList<>();
                    for (var fEntity : fermateRealiDB) {
                        FermataDTO fDto = new FermataDTO();
                        fDto.setIdFermata(fEntity.getIdFermata());
                        fDto.setNomeFermata(fEntity.getNomeFermata()); 
                        listaFermateDTO.add(fDto);
                    }
                    
                
                    turnoDTO.setFermate(listaFermateDTO);
                    System.out.println("[UrbanTrack] Forzate con successo " + listaFermateDTO.size() + " fermate reali nel DTO per la linea: " + codiceLinea);
                    
                } catch (Exception e) {
                    System.out.println("[UrbanTrack] Fallback query nativa fermate: " + e.getMessage());
                    e.printStackTrace();
                }
            }}
        
       
        PosizioneBusLogger posizioneEntity = find.posizioneOrThrow(idBus);
        if (posizioneEntity != null && dettagliCompleti.getInfoBus() != null) {
            PosizioneBusLoggerDTO posizioneDTO = new PosizioneBusLoggerDTO();
            posizioneDTO.setReceived(posizioneEntity.getReceived());
            posizioneDTO.setVelocitaMezzo(posizioneEntity.getVelocitaMezzo());
            posizioneDTO.setStatoServizio(posizioneEntity.getStatoServizio());
            posizioneDTO.setIdFermata(posizioneEntity.getIdLog()); 
            posizioneDTO.setLatitudine(posizioneEntity.getLatitudine());
            posizioneDTO.setLongitudine(posizioneEntity.getLongitudine());
            if (posizioneEntity.getLineaAttiva() != null) {
                posizioneDTO.setIdLineaAttiva(posizioneEntity.getLineaAttiva().getIdLinea());
                posizioneDTO.setCodiceLineaAttiva(posizioneEntity.getLineaAttiva().getCodiceLinea());
                posizioneDTO.setNomeLineaAttiva(posizioneEntity.getLineaAttiva().getNomeLinea());
            }
            
            dettagliCompleti.getInfoBus().setPosizione(posizioneDTO);
        }
        
        return dettagliCompleti;
    }
}