package it.urbantrack.server.repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import it.urbantrack.server.entity.TurnoServizio;


public interface TurnoServizioRepository extends JpaRepository<TurnoServizio, Integer> {

    // ?Query used by BusDettagliCard.jsx to show the next trips for a bus.
    @Query("SELECT t FROM TurnoServizio t JOIN FETCH t.linea WHERE t.bus.idBus = :idBus " +
           "AND t.oraInizio <= :oraLimite " +
           "AND t.oraFine > :oraAttuale " +
           "AND (t.avviato = false OR t.avviato IS NULL) " +
           "ORDER BY t.oraInizio ASC")
    List<TurnoServizio> findProgrammazioneProssimeOre(
        @Param("idBus") Integer idBus, 
        @Param("oraAttuale" ) LocalDateTime oraAttuale, 
        @Param("oraLimite") LocalDateTime oraLimite
    );

     // *Checks for overlapping or inconsistent schedules.
    @Query("SELECT COUNT(t) > 0 FROM TurnoServizio t WHERE t.bus.idBus = :idBus " +
           "AND (:nuovoInizio < t.oraFine AND :nuovoFine > t.oraInizio)")
    boolean existsSovrapposizioni(
        @Param("idBus") Integer idBus,
        @Param("nuovoInizio") LocalDateTime nuovoInizio,
        @Param("nuovoFine") LocalDateTime nuovoFine
    );

    @Query("SELECT COUNT(t) > 0 FROM TurnoServizio t WHERE t.bus.idBus = :idBus " +
           "AND t.idTurno <> :idTurno " +
           "AND (:nuovoInizio < t.oraFine AND :nuovoFine > t.oraInizio)")
    boolean existsSovrapposizioniEscludendoTurno(
        @Param("idBus") Integer idBus,
        @Param("idTurno") Integer idTurno,
        @Param("nuovoInizio") LocalDateTime nuovoInizio,
        @Param("nuovoFine") LocalDateTime nuovoFine
    );

    List<TurnoServizio> findByBus_IdBusAndOraFineAfterOrderByOraInizioAsc(
            Integer idBus,
            LocalDateTime oraAttuale
    );

    @Query("SELECT t FROM TurnoServizio t JOIN FETCH t.bus JOIN FETCH t.linea " +
            "WHERE t.oraInizio >= :oraAttuale AND t.oraInizio <= :oraLimite " +
            "AND t.oraFine > :oraAttuale AND (t.avviato = false OR t.avviato IS NULL) " +
            "ORDER BY t.oraInizio ASC")
    List<TurnoServizio> findAvviiProgrammabili(
            @Param("oraAttuale") LocalDateTime oraAttuale,
            @Param("oraLimite") LocalDateTime oraLimite);

    @Modifying
    @Query("UPDATE TurnoServizio t SET t.avviato = true " +
            "WHERE t.idTurno = :idTurno " +
            "AND t.oraInizio >= :oraAttuale AND t.oraInizio <= :oraLimite " +
            "AND t.oraFine > :oraAttuale AND (t.avviato = false OR t.avviato IS NULL)")
    int marcaAvvio(
            @Param("idTurno") Integer idTurno,
            @Param("oraAttuale") LocalDateTime oraAttuale,
            @Param("oraLimite") LocalDateTime oraLimite);

    @Modifying
    @Query("UPDATE TurnoServizio t SET t.avviato = false WHERE t.idTurno = :idTurno")
    int annullaAvvio(@Param("idTurno") Integer idTurno);

    @Modifying
    @Query("DELETE FROM TurnoServizio t WHERE t.idTurno IN :idsTurni " +
            "AND (t.avviato = false OR t.avviato IS NULL) AND t.oraInizio > :oraAttuale")
    int cancellaTurniFuturiNonAvviati(
            @Param("idsTurni") List<Integer> idsTurni,
            @Param("oraAttuale") LocalDateTime oraAttuale
    );

    @Modifying
    @Query("DELETE FROM TurnoServizio t WHERE t.oraFine <= :oraAttuale")
    int eliminaTurniScaduti(@Param("oraAttuale") LocalDateTime oraAttuale);

    @Modifying
    @Query("DELETE FROM TurnoServizio t WHERE t.bus.idBus IN :idsBus " +
           "AND t.avviato = true AND t.oraFine > :oraAttuale")
    int eliminaTurniAttiviDiBus(
            @Param("idsBus") List<Integer> idsBus,
            @Param("oraAttuale") LocalDateTime oraAttuale
    );

    @Query("SELECT t FROM TurnoServizio t JOIN FETCH t.bus JOIN FETCH t.linea " +
            "WHERE t.avviato = true AND t.oraFine > :oraAttuale ORDER BY t.oraInizio ASC")
    List<TurnoServizio> findTurniAttivi(@Param("oraAttuale") LocalDateTime oraAttuale);

}