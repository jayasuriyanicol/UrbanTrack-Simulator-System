package it.urbantrack.server.controller;

import it.urbantrack.server.entity.PasswordResetToken;
import it.urbantrack.server.entity.Utente;
import it.urbantrack.server.repository.PasswordResetTokenRepository;
import it.urbantrack.server.repository.UtenteRepository;
import it.urbantrack.server.security.JwtService;
import it.urbantrack.server.service.EmailService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UtenteRepository utenteRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    
    // *Token Reset Password
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;

    public record RegisterRequest(String nome, String email, String password) {}
    public record LoginRequest(String email, String password) {}
    public record AuthResponse(String token, String email, String ruolo, String nome) {}
    
    // *Data Reset Password
    public record ForgotPasswordRequest(String email) {}
    public record ResetPasswordRequest(String token, String newPassword) {}

    // *Endpoint to the creation of a new user with the role of "ROLE_ADMIN"
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (utenteRepository.findByEmail(request.email()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("ATTENZIONE! L'email risulta GIA' IN USO!");
        }
        Utente nuovoUtente = new Utente();
        nuovoUtente.setNome(request.nome());
        nuovoUtente.setEmail(request.email());
        // ?ENCRYPT: Hash the password before saving it to the database
        nuovoUtente.setPassword(passwordEncoder.encode(request.password())); 
        nuovoUtente.setRuolo("ROLE_ADMIN");
        
        utenteRepository.save(nuovoUtente);
        return ResponseEntity.ok("SUCCESSO! Utente registrato con successo!");
    } 
    // *Endpoint to authenticate a user and generate a JWT token
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Optional<Utente> utenteOpt = utenteRepository.findByEmail(request.email());
        if (utenteOpt.isPresent()) {
            Utente utente = utenteOpt.get();
             // ?CHECK: Verify the provided password against the hashed password stored in the database
            if (passwordEncoder.matches(request.password(), utente.getPassword())) {
                String token = jwtService.generateToken(utente.getEmail());
                return ResponseEntity.ok(new AuthResponse(token, utente.getEmail(), utente.getRuolo(), utente.getNome()));
            } else {
                // *DEBUG: Log the failed login attempt for debugging purposes
                System.out.println("ACCESSO NEGATO - Password errata per: " + request.email());
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("ERRORE! Le credenziali non sono valide o l'utente non esiste.");
    }
    
    // *Endpoint to require a password reset token and send it via email
    @PostMapping("/forgot-password")
    @Transactional
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        Optional<Utente> utenteOpt = utenteRepository.findByEmail(request.email());
        
        if (utenteOpt.isEmpty()) {
            
            return ResponseEntity.ok("Se l'email esiste, riceverai un link per il reset.");
        }

        Utente utente = utenteOpt.get();

        // ?CLEAN UP: Delete any existing tokens for this user to avoid multiple valid tokens
        tokenRepository.deleteByUtenteId(utente.getId());

        // *CREATE: Generate a new password reset token and save it to the database
        String resetToken = UUID.randomUUID().toString();
        PasswordResetToken myToken = new PasswordResetToken(resetToken, utente);
        tokenRepository.save(myToken);

        emailService.sendPasswordResetEmail(utente.getEmail(), resetToken);

        return ResponseEntity.ok("Se l'email esiste, riceverai un link per il reset.");
    }

    // *Endpoint to reset the password using the provided token and new password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        Optional<PasswordResetToken> tokenOpt = tokenRepository.findByToken(request.token());
        
        if (tokenOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Token non valido o inesistente.");
        }

        PasswordResetToken passToken = tokenOpt.get();

        // ?VERIFY: Check if the token has expired and delete it if so
        if (passToken.getExpiryDate().before(new Date())) {
            tokenRepository.delete(passToken); // Lo eliminiamo perché inutile
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Il token è scaduto. Richiedi un nuovo reset.");
        }

        // ?UPDATE: The token is valid: update the user's password
        Utente utente = passToken.getUtente();
        utente.setPassword(passwordEncoder.encode(request.newPassword())); // Mi raccomando l'encode!
        utenteRepository.save(utente);

        // ?CLEAN UP: Delete the used token so it cannot be reused
        tokenRepository.delete(passToken);

        return ResponseEntity.ok("Password aggiornata con SUCCESSO ! Ora puoi effettuare il login.");
    }
}