package it.urbantrack.server.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import it.urbantrack.server.entity.PosizioneBusLogger;

public interface PosizioneBusLoggerRepository extends JpaRepository<PosizioneBusLogger, Integer> {
	Optional<PosizioneBusLogger> findByBus_IdBus(Integer idBus);
}
