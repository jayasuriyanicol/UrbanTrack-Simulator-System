package it.urbantrack.server.repository;

import it.urbantrack.server.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.Optional;


public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    Optional<PasswordResetToken> findByToken(String token);
    // ?Delete all tokens associated with a specific user ID
    void deleteByUtenteId(Long utenteId); 
}