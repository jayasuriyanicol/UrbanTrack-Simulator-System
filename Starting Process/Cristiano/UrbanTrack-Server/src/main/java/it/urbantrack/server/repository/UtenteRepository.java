package it.urbantrack.server.repository;

import it.urbantrack.server.entity.Utente;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.Optional;

public interface UtenteRepository extends JpaRepository<Utente, Long> {
    
    Optional<Utente> findByEmail(String email);

    Optional<Utente> findByEmailIgnoreCase(String email);
    
}