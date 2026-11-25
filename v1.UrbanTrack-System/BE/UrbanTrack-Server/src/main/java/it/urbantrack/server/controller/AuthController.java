package it.urbantrack.server.controller;

import it.urbantrack.server.entity.PasswordResetToken;
import it.urbantrack.server.entity.EmailVerificationToken;
import it.urbantrack.server.entity.Utente;
import it.urbantrack.server.repository.EmailVerificationTokenRepository;
import it.urbantrack.server.repository.PasswordResetTokenRepository;
import it.urbantrack.server.repository.UtenteRepository;
import it.urbantrack.server.security.JwtService;
import it.urbantrack.server.service.EmailService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailException;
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

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    private static final String RESET_REQUEST_MESSAGE =
            "Se l'email esiste, riceverai un link per il reset.";
    private static final String VERIFICATION_REQUEST_MESSAGE =
            "Se l'indirizzo appartiene a un account non verificato, riceverai un nuovo link.";

    private final UtenteRepository utenteRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    
    // *Token Reset Password
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailVerificationTokenRepository verificationTokenRepository;
    private final EmailService emailService;

    public record RegisterRequest(String nome, String cognome, String email, String password) {}
    public record LoginRequest(String email, String password) {}
    public record AuthResponse(String token, String email, String ruolo, String nome, String cognome) {}
    public record ProfileResponse(String nome, String cognome, String email) {}
    public record ProfileUpdateRequest(String nome, String cognome, String password) {}
    
    // *Data Reset Password
    public record ForgotPasswordRequest(String email) {}
    public record ResetPasswordRequest(String token, String newPassword) {}
    public record VerifyEmailRequest(String token) {}

    // *Create a pending account and send an email verification link
    @PostMapping("/register")
    @Transactional
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (request == null || request.nome() == null || request.nome().isBlank()
                || request.email() == null || request.email().isBlank()
                || request.password() == null || request.password().length() < 8
                || request.password().length() > 30
                || request.nome().trim().length() > 50
                || request.cognome() == null || request.cognome().isBlank()
                || request.cognome().trim().length() > 60) {
            return ResponseEntity.badRequest().body(
                    "Inserisci nome e cognome validi (max 50 e 60 caratteri) e una password di 8-30 caratteri.");
        }

        String normalizedEmail = request.email().trim().toLowerCase(java.util.Locale.ROOT);
        if (utenteRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("ATTENZIONE! L'email risulta GIA' IN USO!");
        }

        Utente nuovoUtente = new Utente();
        nuovoUtente.setNome(request.nome().trim());
        nuovoUtente.setCognome(request.cognome() == null ? "" : request.cognome().trim());
        nuovoUtente.setEmail(normalizedEmail);
        nuovoUtente.setPassword(passwordEncoder.encode(request.password()));
        nuovoUtente.setRuolo("ROLE_ADMIN");
        nuovoUtente.setEmailVerificata(false);
        utenteRepository.save(nuovoUtente);

        EmailVerificationToken verificationToken =
                new EmailVerificationToken(UUID.randomUUID().toString(), nuovoUtente);
        verificationTokenRepository.save(verificationToken);

        try {
            emailService.sendEmailVerification(
                    normalizedEmail, nuovoUtente.getNome(), verificationToken.getToken());
        } catch (RuntimeException exception) {
            log.error("Registration verification email delivery failed.", exception);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body("Account creato ma email non inviata. Puoi richiedere un nuovo link di verifica.");
        }

        return ResponseEntity.ok(
                "Registrazione completata. Controlla la tua email e conferma l'indirizzo prima di accedere.");
    }

    @PostMapping("/verify-email")
    @Transactional
    public ResponseEntity<?> verifyEmail(@RequestBody VerifyEmailRequest request) {
        if (request == null || request.token() == null || request.token().isBlank()) {
            return ResponseEntity.badRequest().body("Link di verifica non valido o scaduto.");
        }

        Optional<EmailVerificationToken> tokenOpt =
                verificationTokenRepository.findByToken(request.token().trim());
        if (tokenOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Link di verifica non valido o scaduto.");
        }

        EmailVerificationToken verificationToken = tokenOpt.get();
        if (verificationToken.getExpiryDate().before(new Date())) {
            verificationTokenRepository.delete(verificationToken);
            return ResponseEntity.badRequest().body("Link di verifica scaduto. Richiedine uno nuovo.");
        }

        Utente utente = verificationToken.getUtente();
        utente.setEmailVerificata(true);
        utenteRepository.save(utente);
        verificationTokenRepository.delete(verificationToken);

        try {
            emailService.sendWelcomeEmail(utente.getEmail(), utente.getNome());
        } catch (RuntimeException exception) {
            log.error("Welcome email delivery failed after successful email verification.", exception);
        }

        return ResponseEntity.ok("Email verificata. Ora puoi accedere a UrbanTrack.");
    }

    @PostMapping("/resend-verification")
    @Transactional
    public ResponseEntity<?> resendVerification(@RequestBody ForgotPasswordRequest request) {
        if (request == null || request.email() == null || request.email().isBlank()) {
            return ResponseEntity.badRequest().body("Inserisci un indirizzo email valido.");
        }

        Optional<Utente> utenteOpt =
                utenteRepository.findByEmailIgnoreCase(request.email().trim());
        if (utenteOpt.isPresent() && !utenteOpt.get().isEmailVerificata()) {
            Utente utente = utenteOpt.get();
            verificationTokenRepository.deleteByUtenteId(utente.getId());
            verificationTokenRepository.flush();
            EmailVerificationToken token =
                    new EmailVerificationToken(UUID.randomUUID().toString(), utente);
            verificationTokenRepository.save(token);
            try {
                emailService.sendEmailVerification(utente.getEmail(), utente.getNome(), token.getToken());
            } catch (RuntimeException exception) {
                log.error("Resent verification email delivery failed.", exception);
            }
        }

        return ResponseEntity.ok(VERIFICATION_REQUEST_MESSAGE);
    } 
    // *Endpoint to authenticate a user and generate a JWT token
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        if (request == null || request.email() == null || request.password() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("ERRORE! Le credenziali non sono valide o l'utente non esiste.");
        }
        Optional<Utente> utenteOpt = utenteRepository.findByEmailIgnoreCase(request.email().trim());
        if (utenteOpt.isPresent()) {
            Utente utente = utenteOpt.get();
             // ?CHECK: Verify the provided password against the hashed password stored in the database
            if (passwordEncoder.matches(request.password(), utente.getPassword())) {
                if (!utente.isEmailVerificata()) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body("Conferma il tuo indirizzo email prima di accedere.");
                }
                String token = jwtService.generateToken(utente.getEmail());
                return ResponseEntity.ok(new AuthResponse(token, utente.getEmail(), utente.getRuolo(), utente.getNome(), utente.getCognome()));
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
        if (request == null || request.email() == null || request.email().isBlank()) {
            return ResponseEntity.badRequest().body("Inserisci un indirizzo email valido.");
        }
        Optional<Utente> utenteOpt = utenteRepository.findByEmailIgnoreCase(request.email().trim());
        
        if (utenteOpt.isEmpty()) {
            return ResponseEntity.ok(RESET_REQUEST_MESSAGE);
        }

        Utente utente = utenteOpt.get();

        // ?CLEAN UP: Delete any existing tokens for this user to avoid multiple valid tokens
        tokenRepository.deleteByUtenteId(utente.getId());
        tokenRepository.flush();

        // *CREATE: Generate a new password reset token and save it to the database
        String resetToken = UUID.randomUUID().toString();
        PasswordResetToken myToken = new PasswordResetToken(resetToken, utente);
        tokenRepository.save(myToken);

        try {
            emailService.sendPasswordResetEmail(utente.getEmail(), resetToken);
        } catch (MailException | IllegalStateException exception) {
            tokenRepository.delete(myToken);
            log.error("Password reset email delivery failed; verify SMTP configuration and connectivity.", exception);
        }

        return ResponseEntity.ok(RESET_REQUEST_MESSAGE);
    }

    // *Endpoint to reset the password using the provided token and new password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        if (request == null || request.token() == null || request.token().isBlank()) {
            return ResponseEntity.badRequest().body("Token non valido o inesistente.");
        }
        if (request.newPassword() == null || request.newPassword().length() < 8
                || request.newPassword().length() > 30) {
            return ResponseEntity.badRequest().body("La nuova password deve contenere da 8 a 30 caratteri.");
        }
        Optional<PasswordResetToken> tokenOpt = tokenRepository.findByToken(request.token());
        
        if (tokenOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Token non valido o inesistente.");
        }

        PasswordResetToken passToken = tokenOpt.get();

        // ?VERIFY: Check if the token has expired and delete it if so
        if (passToken.getExpiryDate().before(new Date())) {
            tokenRepository.delete(passToken);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Il token è scaduto. Richiedi un nuovo reset.");
        }

        // ?UPDATE: The token is valid: update the user's password
        Utente utente = passToken.getUtente();
        utente.setPassword(passwordEncoder.encode(request.newPassword()));
        utenteRepository.save(utente);

        // ?CLEAN UP: Delete the used token so it cannot be reused
        tokenRepository.delete(passToken);

        return ResponseEntity.ok("Password aggiornata con SUCCESSO ! Ora puoi effettuare il login.");
    }

    // *Endpoint to get the authenticated user's profile
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestHeader("Authorization") String authHeader) {
        String email = jwtService.extractEmail(authHeader.substring(7));
        Optional<Utente> utenteOpt = utenteRepository.findByEmailIgnoreCase(email);
        
        if (utenteOpt.isPresent()) {
            Utente utente = utenteOpt.get();
            return ResponseEntity.ok(new ProfileResponse(utente.getNome(), utente.getCognome(), utente.getEmail()));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Utente non autenticato.");
    }

    // *Endpoint to update the authenticated user's profile
    @PutMapping("/profile")
    @Transactional
    public ResponseEntity<?> updateProfile(@RequestHeader("Authorization") String authHeader,
                                           @RequestBody ProfileUpdateRequest request) {
        String email = jwtService.extractEmail(authHeader.substring(7));
        Optional<Utente> utenteOpt = utenteRepository.findByEmailIgnoreCase(email);
        
        if (utenteOpt.isPresent()) {
            String nuovoNome = request.nome() == null ? "" : request.nome().trim();
            String nuovoCognome = request.cognome() == null ? "" : request.cognome().trim();

            if (nuovoNome.isEmpty()) {
                return ResponseEntity.badRequest().body("Il nome è obbligatorio.");
            }
            if (nuovoCognome.isEmpty()) {
                return ResponseEntity.badRequest().body("Il cognome è obbligatorio.");
            }
            if (nuovoNome.length() > 50) {
                return ResponseEntity.badRequest().body("Il nome può contenere al massimo 50 caratteri.");
            }
            if (nuovoCognome.length() > 60) {
                return ResponseEntity.badRequest().body("Il cognome può contenere al massimo 60 caratteri.");
            }

            Utente utente = utenteOpt.get();
            boolean passwordInserita = request.password() != null && !request.password().isBlank();
            if (nuovoNome.equals(utente.getNome().trim())
                    && nuovoCognome.equals(utente.getCognome() == null ? "" : utente.getCognome().trim())
                    && !passwordInserita) {
                return ResponseEntity.badRequest().body("Non è stata effettuata alcuna modifica.");
            }

            if (passwordInserita && (request.password().length() < 8 || request.password().length() > 30)) {
                return ResponseEntity.badRequest().body("La password deve contenere da 8 a 30 caratteri.");
            }

            if (nuovoNome != null && !nuovoNome.isBlank()) {
                utente.setNome(nuovoNome);
            }
            if (nuovoCognome != null && !nuovoCognome.isBlank()) {
                utente.setCognome(nuovoCognome);
            }
            if (request.password() != null && request.password().length() >= 8) {
                utente.setPassword(passwordEncoder.encode(request.password()));
            }
            utenteRepository.save(utente);
            return ResponseEntity.ok("Profilo aggiornato con successo.");
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Utente non autenticato.");
    }
}