package it.urbantrack.server.repository;

import java.util.Optional;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;

import jakarta.persistence.LockModeType;
import it.urbantrack.server.domain.StatoServizio;
import it.urbantrack.server.entity.PosizioneBusLogger;

public interface PosizioneBusLoggerRepository extends JpaRepository<PosizioneBusLogger, Integer> {
	Optional<PosizioneBusLogger> findByBus_IdBus(Integer idBus);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	List<PosizioneBusLogger> findByStatoServizioAndOraCapolineaIsNull(StatoServizio stato);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT p FROM PosizioneBusLogger p WHERE p.statoServizio = :stato "
			+ "AND p.oraCapolinea <= :limite")
	List<PosizioneBusLogger> findByStatoServizioScaduto(
			@Param("stato") StatoServizio stato,
			@Param("limite") LocalDateTime limite
	);

}
