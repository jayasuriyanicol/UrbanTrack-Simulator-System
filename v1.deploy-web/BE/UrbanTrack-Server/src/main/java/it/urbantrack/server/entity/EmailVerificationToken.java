package it.urbantrack.server.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Entity
@Table(name = "email_verification_token")
@Data
@NoArgsConstructor
public class EmailVerificationToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String token;

    @OneToOne(targetEntity = Utente.class, fetch = FetchType.EAGER)
    @JoinColumn(nullable = false, unique = true, name = "utente_id")
    private Utente utente;

    @Column(nullable = false)
    private Date expiryDate;

    public EmailVerificationToken(String token, Utente utente) {
        this.token = token;
        this.utente = utente;
        this.expiryDate = new Date(System.currentTimeMillis() + 1000L * 60 * 60 * 24);
    }
}
