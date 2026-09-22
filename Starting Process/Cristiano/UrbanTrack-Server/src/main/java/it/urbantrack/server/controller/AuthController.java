package it.urbantrack.server.controller;

import it.urbantrack.server.entity.Utente; 
import it.urbantrack.server.repository.UtenteRepository; 
import it.urbantrack.server.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UtenteRepository utenteRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;


    public record AuthRequest(String email, String password) {}
    public record AuthResponse(String token, String email, String ruolo) {}

    // *Endpoint to the creation of a new user with the role of "ROLE_ADMIN"
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody AuthRequest request) {
        if (utenteRepository.findByEmail(request.email()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("ATTENZIONE ! L'email risulta GIA' IN USO !");
        }

        Utente nuovoUtente = new Utente();
        nuovoUtente.setEmail(request.email());

        // ?ENCRYPT: Hash the password before saving it to the database
        nuovoUtente.setPassword(passwordEncoder.encode(request.password())); 
        nuovoUtente.setRuolo("ROLE_ADMIN");
        
        utenteRepository.save(nuovoUtente);
        return ResponseEntity.ok("SUCCESSO ! Utente registrato con successo !");
    } 

    // *Endpoint to authenticate a user and generate a JWT token
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        Optional<Utente> utenteOpt = utenteRepository.findByEmail(request.email());

        if (utenteOpt.isPresent()) {
            Utente utente = utenteOpt.get();
            
            // ?CHECK: Verify the provided password against the hashed password stored in the database
            if (passwordEncoder.matches(request.password(), utente.getPassword())) {
                String token = jwtService.generateToken(utente.getEmail());
                return ResponseEntity.ok(new AuthResponse(token, utente.getEmail(), utente.getRuolo()));
            }
        }
        
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("ERRORE ! Le Credenziali NON risultano valide! ");
    }
}