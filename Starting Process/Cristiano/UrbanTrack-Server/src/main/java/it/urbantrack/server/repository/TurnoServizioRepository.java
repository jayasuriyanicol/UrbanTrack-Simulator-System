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

    @Query("SELECT t FROM TurnoServizio t WHERE t.bus.idBus = :idBus " +
           "AND t.orarioInizio >= :oraAttuale " +
           "AND t.orarioInizio <= :oraLimite " +
           "ORDER BY t.orarioInizio ASC")
    List<TurnoServizio> findProgrammazioneProssimeOre(
        @Param("idBus") Integer idBus, 
        @Param("oraAttuale") LocalDateTime oraAttuale, 
        @Param("oraLimite") LocalDateTime oraLimite
    );
}