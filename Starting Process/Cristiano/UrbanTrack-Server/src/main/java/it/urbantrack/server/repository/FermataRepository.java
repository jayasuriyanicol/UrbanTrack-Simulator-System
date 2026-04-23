package it.urbantrack.server.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import it.urbantrack.server.entity.Fermata;

public interface FermataRepository extends JpaRepository<Fermata, Integer> {

}
