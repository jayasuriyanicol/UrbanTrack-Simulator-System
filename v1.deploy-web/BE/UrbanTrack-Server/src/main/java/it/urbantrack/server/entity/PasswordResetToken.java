package it.urbantrack.server.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Entity
@Table(name = "password_reset_token")
@Data
@NoArgsConstructor
public class PasswordResetToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String token;

    
    @OneToOne(targetEntity = Utente.class, fetch = FetchType.EAGER)
    @JoinColumn(nullable = false, name = "utente_id")
    private Utente utente;

    @Column(nullable = false)
    private Date expiryDate;

    
    public PasswordResetToken(String token, Utente utente) {
        this.token = token;
        this.utente = utente;
        
        // *Set the expiry date to 15 minutes from now
        this.expiryDate = new Date(System.currentTimeMillis() + 1000 * 60 * 15);
    }
}