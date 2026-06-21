package it.urbantrack.server.repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import it.urbantrack.server.entity.TurnoServizio;

@Repository
public interface TurnoServizioRepository extends JpaRepository<TurnoServizio, Integer> {

    //? Query per mostrare su 'BusDettagliCard.jsx', la programmazione delle prossime corse di un determinato idBus
    @Query("SELECT t FROM TurnoServizio t WHERE t.bus.idBus = :idBus " +
           "AND t.oraInizio >= :oraAttuale " +
           "AND t.oraInizio <= :oraLimite " +
           "ORDER BY t.oraInizio ASC")
    List<TurnoServizio> findProgrammazioneProssimeOre(
        @Param("idBus") Integer idBus, 
        @Param("oraAttuale") LocalDateTime oraAttuale, 
        @Param("oraLimite") LocalDateTime oraLimite
    );

     //? Query di controllo per evitare sovrapposizioni/incongrunzse negli orari, ritorna un booleano    
    @Query("SELECT COUNT(t) > 0 FROM TurnoServizio t WHERE t.bus.idBus = :idBus " +
           "AND (:nuovoInizio < t.oraFine AND :nuovoFine > t.oraInizio)")
    boolean existsSovrapposizioni(
        @Param("idBus") Integer idBus,
        @Param("nuovoInizio") LocalDateTime nuovoInizio,
        @Param("nuovoFine") LocalDateTime nuovoFine
    );
}