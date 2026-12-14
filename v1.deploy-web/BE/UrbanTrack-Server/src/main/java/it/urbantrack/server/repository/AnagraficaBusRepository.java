package it.urbantrack.server.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import it.urbantrack.server.entity.AnagraficaBus;
import jakarta.persistence.LockModeType;

public interface AnagraficaBusRepository extends JpaRepository<AnagraficaBus, Integer> {
	boolean existsByTarga(String targa);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT b FROM AnagraficaBus b WHERE b.idBus = :idBus")
	Optional<AnagraficaBus> findByIdForUpdate(@Param("idBus") Integer idBus);
}
