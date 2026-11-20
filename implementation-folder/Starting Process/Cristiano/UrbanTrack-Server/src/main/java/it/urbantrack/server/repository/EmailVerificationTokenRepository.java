package it.urbantrack.server.repository;

import it.urbantrack.server.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {
    Optional<EmailVerificationToken> findByToken(String token);

    @Modifying(flushAutomatically = true)
    @Query("delete from EmailVerificationToken token where token.utente.id = :utenteId")
    void deleteByUtenteId(@Param("utenteId") Long utenteId);
}
