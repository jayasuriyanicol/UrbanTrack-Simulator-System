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
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor  
public class TurnoServizioService {


    private final TurnoServizioRepository turnoServizioRepository;


    private final AnagraficaBusRepository busRepository;


    private final LineaRepository lineaRepository;

    private final SimulatoreService simulatoreService;

    // *Retrieves the schedule for the next three hours.
    @Transactional(readOnly = true)
    public List<TurnoServizioDTO> getProgrammazioneProssimeOre(Integer idBus) {
        LocalDateTime oraAttuale = LocalDateTime.now();
        LocalDateTime oraLimite = oraAttuale.plusDays(2);

        List<TurnoServizio> turni = turnoServizioRepository.findProgrammazioneProssimeOre(idBus, oraAttuale, oraLimite);
        List<TurnoServizioDTO> dtos = new ArrayList<>();

        for (TurnoServizio turno : turni) {
            TurnoServizioDTO dto = new TurnoServizioDTO();
            dto.setIdTurno(turno.getIdTurno());
            dto.setIdLinea(turno.getLinea().getIdLinea());
            dto.setOraInizio(turno.getOraInizio());
            dto.setOraFine(turno.getOraFine());
            dto.setAvviato(Boolean.TRUE.equals(turno.getAvviato()));
            if (turno.getLinea() != null) {
                dto.setCodiceLinea(turno.getLinea().getCodiceLinea());
                dto.setNomeLinea(turno.getLinea().getNomeLinea());
            }
            dtos.add(dto);
        }

        return dtos;
    }

   // ?Saves a shift only after validating its dates and checking the bus schedule.
    @Transactional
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
        
        if (!req.getOraFine().isAfter(req.getOraInizio())) {
            throw new IllegalArgumentException("L'orario di fine deve essere successivo all'orario di inizio.");
        }
        if (!req.getOraInizio().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("L'orario di inizio deve essere nel futuro.");
        }

        LocalDate dataInizio = req.getOraInizio().toLocalDate();
        if (req.getDataTurno() != null && !req.getDataTurno().equals(dataInizio)) {
            throw new IllegalArgumentException("La data del turno deve coincidere con la data di inizio.");
        }

        // *VALIDATION: Check if the date of the shift is today or tomorrow, otherwise throw an exception
        LocalDate dataVerifica = dataInizio;
        LocalDate oggi = LocalDate.now();
        LocalDate massimoConsentito = oggi.plusDays(1);

        if (dataVerifica.isBefore(oggi) || dataVerifica.isAfter(massimoConsentito)) {
            throw new IllegalArgumentException("ERRORE: La data del turno può essere inserita solo per oggi o al massimo per il giorno seguente!");
        }

        
        // Locking the bus row serializes concurrent schedule checks for the same bus.
        AnagraficaBus bus = busRepository.findByIdForUpdate(req.getIdBus())
                .orElseThrow(() -> new IllegalArgumentException("ERRORE: Bus NON trovato nel sistema con ID: " + req.getIdBus()));

        // *Validate the data before creating the schedule object.
        boolean haConflitti = turnoServizioRepository.existsSovrapposizioni(
                req.getIdBus(),
                req.getOraInizio(),
                req.getOraFine()
        );

        if (haConflitti) {
            throw new IllegalStateException("È già programmato un turno per il bus selezionato in questa fascia oraria.");
        }

       // *Handle validation errors and recover through the database.
        Linea linea = lineaRepository.findById(req.getIdLinea())
                .orElseThrow(() -> new IllegalArgumentException("ERRORE: Linea NON trovata nel sistema con ID: " + req.getIdLinea()));

        validaPianificazioneDopoAvvio(req.getIdBus(), req.getOraInizio());

        // *Create and persist the shift after successful validation.
        TurnoServizio nuovoTurno = new TurnoServizio();
        nuovoTurno.setBus(bus);
        nuovoTurno.setLinea(linea);
        nuovoTurno.setDataTurno(dataVerifica);
        nuovoTurno.setOraInizio(req.getOraInizio());
        nuovoTurno.setOraFine(req.getOraFine());

        return turnoServizioRepository.save(nuovoTurno);
    }

    private void validaPianificazioneDopoAvvio(Integer idBus, LocalDateTime oraInizio) {
        Instant avvio = simulatoreService.getAvvioEffettivoBus(idBus);
        if (avvio == null) return;

        LocalDateTime primoAvvioConsentito = LocalDateTime.ofInstant(avvio, ZoneId.systemDefault()).plusMinutes(15);
        if (oraInizio.isBefore(primoAvvioConsentito)) {
            throw new IllegalStateException("Il bus " + idBus + " è già in corsa. Una nuova corsa può partire dalle "
                    + primoAvvioConsentito.toLocalTime().withSecond(0).withNano(0) + ", cioè 15 minuti dopo l'avvio effettivo.");
        }
    }


    @Transactional
    public List<Integer> preparaAvvioManuale(List<Integer> idsBus, Integer idLinea, LocalDateTime oraAttuale) {
        List<Integer> turniDaAvviare = new ArrayList<>();
        for (Integer idBus : idsBus) {
            List<TurnoServizio> turni = turnoServizioRepository
                    .findByBus_IdBusAndOraFineAfterOrderByOraInizioAsc(idBus, oraAttuale);

            TurnoServizio turnoAttivo = turni.stream()
                    .filter(turno -> !oraAttuale.isBefore(turno.getOraInizio().minusMinutes(15))
                            && !oraAttuale.isAfter(turno.getOraInizio().plusMinutes(15))
                            && oraAttuale.isBefore(turno.getOraFine()))
                    .findFirst()
                    .orElse(null);

            if (turnoAttivo == null) continue;

            if (Boolean.TRUE.equals(turnoAttivo.getAvviato())) {
                throw new IllegalStateException("Il turno programmato del bus " + idBus + " è già stato avviato.");
            }
            if (!turnoAttivo.getLinea().getIdLinea().equals(idLinea)) {
                throw new IllegalStateException("Per il bus " + idBus + " è programmata la linea "
                        + turnoAttivo.getLinea().getCodiceLinea() + ". Seleziona la linea del turno salvato.");
            }
            turniDaAvviare.add(turnoAttivo.getIdTurno());
        }

        for (Integer idTurno : turniDaAvviare) {
            LocalDateTime oraInizioMinima = oraAttuale.minusMinutes(15);
            LocalDateTime oraInizioMassima = oraAttuale.plusMinutes(15);
            if (turnoServizioRepository.marcaAvvio(idTurno, oraInizioMinima, oraInizioMassima) != 1) {
                throw new IllegalStateException("Il turno è già stato preso in carico per l'avvio o fuori dalla finestra consentita.");
            }
        }
        return turniDaAvviare;
    }

    @Transactional
    public void annullaTentativoAvvio(List<Integer> idTurni) {
        idTurni.forEach(turnoServizioRepository::annullaAvvio);
    }

    @Transactional
    public List<TurnoServizio> acquisisciTurniDaAvviare(LocalDateTime oraAttuale) {
        LocalDateTime oraInizioMinima = oraAttuale.minusMinutes(15);
        LocalDateTime oraInizioMassima = oraAttuale;
        List<TurnoServizio> turniAvviabili = turnoServizioRepository.findAvviiProgrammabili(
                oraInizioMinima, oraInizioMassima);
        List<TurnoServizio> acquisiti = new ArrayList<>();
        for (TurnoServizio turno : turniAvviabili) {
            if (turnoServizioRepository.marcaAvvio(turno.getIdTurno(), oraInizioMinima, oraInizioMassima) == 1) {
                turno.setAvviato(true);
                acquisiti.add(turno);
            }
        }
        return acquisiti;
    }

    @Transactional
    public void annullaTentativoAvvio(Integer idTurno) {
        turnoServizioRepository.annullaAvvio(idTurno);
    }

    @Transactional
    public void cancellaTurni(List<Integer> idTurni) {
        if (idTurni == null || idTurni.isEmpty()) {
            throw new IllegalArgumentException("Seleziona almeno un turno da cancellare.");
        }

        List<Integer> idsUnici = idTurni.stream().distinct().toList();
        List<TurnoServizio> turni = turnoServizioRepository.findAllById(idsUnici);
        if (turni.size() != idsUnici.size()) {
            throw new IllegalArgumentException("Uno o più turni selezionati non esistono più.");
        }

        int cancellati = turnoServizioRepository.cancellaTurniFuturiNonAvviati(idsUnici, LocalDateTime.now());
        if (cancellati != idsUnici.size()) {
            throw new IllegalStateException("Non è possibile cancellare un turno già avviato o arrivato all'orario di partenza.");
        }
    }

    @Transactional
    public int eliminaTurniScaduti(LocalDateTime oraAttuale) {
        return turnoServizioRepository.eliminaTurniScaduti(oraAttuale);
    }

    @Transactional
    public TurnoServizio modificaTurno(Integer idTurno, NuovoTurnoRequest req) {
        TurnoServizio turno = turnoServizioRepository.findById(idTurno)
                .orElseThrow(() -> new IllegalArgumentException("Turno pianificato non trovato."));
        if (Boolean.TRUE.equals(turno.getAvviato()) || !turno.getOraInizio().isAfter(LocalDateTime.now())) {
            throw new IllegalStateException("Non è possibile modificare un turno già avviato o iniziato.");
        }
        if (req == null || req.getIdBus() == null || req.getIdLinea() == null
                || req.getOraInizio() == null || req.getOraFine() == null) {
            throw new IllegalArgumentException("Dati del turno incompleti.");
        }
        if (!req.getOraFine().isAfter(req.getOraInizio())) {
            throw new IllegalArgumentException("L'orario di fine deve essere successivo all'orario di inizio.");
        }
        if (!req.getOraInizio().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("L'orario di inizio deve essere nel futuro.");
        }
        validaIntervalloDataTurno(req);
        validaPianificazioneDopoAvvio(req.getIdBus(), req.getOraInizio());
        if (turnoServizioRepository.existsSovrapposizioniEscludendoTurno(
                req.getIdBus(), idTurno, req.getOraInizio(), req.getOraFine())) {
            throw new IllegalStateException("È già programmato un turno per il bus selezionato in questa fascia oraria.");
        }

        AnagraficaBus bus = busRepository.findById(req.getIdBus())
                .orElseThrow(() -> new IllegalArgumentException("Bus non trovato."));
        Linea linea = lineaRepository.findById(req.getIdLinea())
                .orElseThrow(() -> new IllegalArgumentException("Linea non trovata."));
        turno.setBus(bus);
        turno.setLinea(linea);
        turno.setDataTurno(req.getOraInizio().toLocalDate());
        turno.setOraInizio(req.getOraInizio());
        turno.setOraFine(req.getOraFine());
        return turnoServizioRepository.save(turno);
    }

    private void validaIntervalloDataTurno(NuovoTurnoRequest req) {
        LocalDate dataInizio = req.getOraInizio().toLocalDate();
        LocalDate oggi = LocalDate.now();
        LocalDate domani = oggi.plusDays(1);
        if (dataInizio.isBefore(oggi) || dataInizio.isAfter(domani)) {
            throw new IllegalArgumentException(
                    "La data del turno può essere inserita solo per oggi o al massimo per il giorno seguente.");
        }
        if (req.getDataTurno() != null && !req.getDataTurno().equals(dataInizio)) {
            throw new IllegalArgumentException("La data del turno deve coincidere con la data di inizio.");
        }
    }

    @Transactional
    public int eliminaTurniAttiviDiBus(List<Integer> idsBus) {
        if (idsBus == null || idsBus.isEmpty()) return 0;
        return turnoServizioRepository.eliminaTurniAttiviDiBus(idsBus, LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public List<TurnoServizio> getTurniInterrotti() {
        return turnoServizioRepository.findTurniAttivi(LocalDateTime.now()).stream()
                .filter(turno -> !simulatoreService.isBusRunning(turno.getBus().getIdBus()))
                .filter(turno -> !simulatoreService.isBusInPausa(turno.getBus().getIdBus()))
                .toList();
    }

}