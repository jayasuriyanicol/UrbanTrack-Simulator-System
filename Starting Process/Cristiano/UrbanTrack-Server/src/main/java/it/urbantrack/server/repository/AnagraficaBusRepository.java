package it.urbantrack.server.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import it.urbantrack.server.entity.AnagraficaBus;

public interface AnagraficaBusRepository extends JpaRepository<AnagraficaBus, Integer> {
	boolean existsByTarga(String targa);
}
