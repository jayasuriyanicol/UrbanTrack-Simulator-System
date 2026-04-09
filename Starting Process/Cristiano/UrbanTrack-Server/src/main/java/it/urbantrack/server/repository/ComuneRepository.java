package it.urbantrack.server.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import it.urbantrack.server.entity.Comune;
import it.urbantrack.server.entity.Deposito;

public interface ComuneRepository extends JpaRepository<Comune, String> {
	@Query(value = "SELECT * FROM Deposito AS dep WHERE dep.nome_deposito = :nomeDaRicercare", nativeQuery = true)
	Optional<Deposito> findDepositoByNome(@Param("nomeDaRicercare") String nomeDaRicercare);

	@Query(value = "SELECT * FROM Deposito AS dep WHERE dep.nome_deposito = :nomeDaRicercare AND dep.comune_appartenenza = :nomeComuneAppartenenza", nativeQuery = true)
	Optional<Deposito> findDepositoByComuneAndNome(@Param("nomeDaRicercare") String nomeDaRicercare, @Param("nomeComuneAppartenenza") String nomeComuneAppartenenza);
}
