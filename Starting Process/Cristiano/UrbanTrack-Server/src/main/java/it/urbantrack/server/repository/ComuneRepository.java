package it.urbantrack.server.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import it.urbantrack.server.entity.Comune;

public interface ComuneRepository extends JpaRepository<Comune, String> {
	@Query(value = "SELECT dep FROM Comune AS com JOIN Deposito AS dep ON dep.comune_appartenenza = com.nome_comune AND dep.nome_deposito = :nomeDaRicercare")
	Optional<Comune> findByNomeDeposito(@Param("nomeDaRicercare") String nomeDaRicercare);
}
