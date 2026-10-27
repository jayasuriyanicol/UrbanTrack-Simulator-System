package it.urbantrack.server.service;

import it.urbantrack.server.dto.NuovoTurnoRequest;
import it.urbantrack.server.dto.TurnoServizioDTO;
import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.entity.Linea;
import it.urbantrack.server.entity.TurnoServizio;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.repository.LineaRepository;
import it.urbantrack.server.repository.TurnoServizioRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor  
public class TurnoServizioService {


    private final TurnoServizioRepository turnoServizioRepository;


    private final AnagraficaBusRepository busRepository;


    private final LineaRepository lineaRepository;

    
    // *Metodo per il recupero dati fi programmazione per le prossime tot ore: in questo caso 3
    public List<TurnoServizioDTO> getProgrammazioneProssimeOre(Integer idBus) {
        LocalDateTime oraAttuale = LocalDateTime.now();
        LocalDateTime oraLimite = oraAttuale.plusHours(3);

        List<TurnoServizio> turni = turnoServizioRepository.findProgrammazioneProssimeOre(idBus, oraAttuale, oraLimite);
        List<TurnoServizioDTO> dtos = new ArrayList<>();

        for (TurnoServizio turno : turni) {
            TurnoServizioDTO dto = new TurnoServizioDTO();
            dto.setIdTurno(turno.getIdTurno());
            dto.setOraInizio(turno.getOraInizio());
            dto.setOraFine(turno.getOraFine());
            
            if (turno.getLinea() != null) {
                dto.setCodiceLinea(turno.getLinea().getCodiceLinea());
                dto.setNomeLinea(turno.getLinea().getNomeLinea());
            }
            dtos.add(dto);
        }

        return dtos;
    }

   // ? Procede con il salavataggio del turno prevai verifica di non sovrapposizioni, senno Exception
    public TurnoServizio salvaTurno(NuovoTurnoRequest req) {
     

        if (req == null) {
            throw new IllegalArgumentException("ATTENZIONE! Errore: La richiesta di creazione turno NON può essere NULLA !");
        }

        
        if (req.getIdBus() == null) {
            throw new IllegalArgumentException("ATTENZIONE ! Impossibile salvare il turno: ID Bus mancante o non valido !");
        }
        if (req.getIdLinea() == null) {
            throw new IllegalArgumentException("ATTENZIONE ! Impossibile salvare il turno: ID Linea mancante o non valido !");
        }

     
        if (req.getOraFine() == null || req.getOraInizio() == null) {
            throw new IllegalArgumentException("ERRORE: Orari di inizio e fine turno obbligatori!");
        }
        
        if (req.getOraFine().isBefore(req.getOraInizio())) {
            throw new IllegalArgumentException("CONFLITTO ! L'orario di fine non può essere antecedente all'orario di inizio!");
        }

        // *VALIDATION: Check if the date of the shift is today or tomorrow, otherwise throw an exception
        LocalDate dataVerifica = req.getDataTurno() != null ? req.getDataTurno() : req.getOraInizio().toLocalDate();
        LocalDate oggi = LocalDate.now();
        LocalDate massimoConsentito = oggi.plusDays(1);

        if (dataVerifica.isBefore(oggi) || dataVerifica.isAfter(massimoConsentito)) {
            throw new IllegalArgumentException("ERRORE: La data del turno può essere inserita solo per oggi o al massimo per il giorno seguente!");
        }

        
        //? Controlla se tutto è corente per la creazione dell'OBJ
        boolean haConflitti = turnoServizioRepository.existsSovrapposizioni(
                req.getIdBus(),
                req.getOraInizio(),
                req.getOraFine()
        );

        if (haConflitti) {
            throw new IllegalStateException("ERRORE nella CREAZIONE DEL TURNO! Il bus selezionato è già occupato in un altro turno in questa fascia oraria !");
        }

       // ! Errori controllati e recupero tramite il DB
        AnagraficaBus bus = busRepository.findById(req.getIdBus())
                .orElseThrow(() -> new IllegalArgumentException("ERRORE: Bus NON trovato nel sistema con ID: " + req.getIdBus()));

        Linea linea = lineaRepository.findById(req.getIdLinea())
                .orElseThrow(() -> new IllegalArgumentException("ERRORE: Linea NON trovata nel sistema con ID: " + req.getIdLinea()));

        

        // *Creazione del Turno OBJ nel caso di successo nelle validazioni precedenti con salvataggio nel DB
        TurnoServizio nuovoTurno = new TurnoServizio();
        nuovoTurno.setBus(bus);
        nuovoTurno.setLinea(linea);
        nuovoTurno.setDataTurno(dataVerifica);
        nuovoTurno.setOraInizio(req.getOraInizio());
        nuovoTurno.setOraFine(req.getOraFine());

        return turnoServizioRepository.save(nuovoTurno);
    }
}