package it.urbantrack.server.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.Date;

import it.urbantrack.server.entity.Utente;
import it.urbantrack.server.entity.EmailVerificationToken;
import it.urbantrack.server.repository.EmailVerificationTokenRepository;
import it.urbantrack.server.repository.PasswordResetTokenRepository;
import it.urbantrack.server.repository.UtenteRepository;
import it.urbantrack.server.security.JwtService;
import it.urbantrack.server.service.EmailService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

class AuthControllerTest {

    @Test
    void trovaAccountResetSenzaDistinguereMaiuscoleNellEmail() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        PasswordResetTokenRepository tokens = mock(PasswordResetTokenRepository.class);
        EmailVerificationTokenRepository verificationTokens = mock(EmailVerificationTokenRepository.class);
        EmailService emailService = mock(EmailService.class);
        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                tokens,
                verificationTokens,
                emailService
        );
        Utente utente = new Utente();
        utente.setId(7L);
        utente.setEmail("utente@example.com");
        when(utenti.findByEmailIgnoreCase("utente@example.com")).thenReturn(Optional.of(utente));

        var response = controller.forgotPassword(
                new AuthController.ForgotPasswordRequest("  UTENTE@EXAMPLE.COM  ")
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(utenti).findByEmailIgnoreCase("utente@example.com");
        verify(tokens).deleteByUtenteId(7L);
        verify(emailService).sendPasswordResetEmail(
                org.mockito.ArgumentMatchers.eq("utente@example.com"),
                org.mockito.ArgumentMatchers.anyString()
        );
    }

    @Test
    void accountInesistenteRiceveLaStessaRispostaGenericaSenzaInvioEmail() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        EmailService emailService = mock(EmailService.class);
        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                mock(EmailVerificationTokenRepository.class),
                emailService
        );
        when(utenti.findByEmailIgnoreCase("unknown@example.com")).thenReturn(Optional.empty());

        var response = controller.forgotPassword(
                new AuthController.ForgotPasswordRequest("unknown@example.com")
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        verifyNoInteractions(emailService);
    }

    @Test
    void registrazioneCreaAccountNonVerificatoEInviaLink() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        EmailVerificationTokenRepository tokens = mock(EmailVerificationTokenRepository.class);
        EmailService emailService = mock(EmailService.class);
        when(utenti.findByEmailIgnoreCase("utente@example.com")).thenReturn(Optional.empty());
        when(encoder.encode("Password1!")).thenReturn("hashed-password");
        when(utenti.save(org.mockito.ArgumentMatchers.any(Utente.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(tokens.save(org.mockito.ArgumentMatchers.any()))
                .thenAnswer(invocation -> invocation.getArgument(0));

        AuthController controller = new AuthController(
                utenti,
                encoder,
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                tokens,
                emailService
        );

        var response = controller.register(new AuthController.RegisterRequest(
                "  Mario Rossi ", "Bianchi", " Utente@Example.com ", "Password1!"));

        assertEquals(HttpStatus.OK, response.getStatusCode());
        org.mockito.ArgumentCaptor<Utente> userCaptor =
                org.mockito.ArgumentCaptor.forClass(Utente.class);
        verify(utenti).save(userCaptor.capture());
        assertEquals("Mario Rossi", userCaptor.getValue().getNome());
        assertEquals("utente@example.com", userCaptor.getValue().getEmail());
        assertEquals("hashed-password", userCaptor.getValue().getPassword());
        assertEquals("ROLE_USER", userCaptor.getValue().getRuolo());
        org.junit.jupiter.api.Assertions.assertFalse(userCaptor.getValue().isEmailVerificata());
        verify(emailService).sendEmailVerification(
                org.mockito.ArgumentMatchers.eq("utente@example.com"),
                org.mockito.ArgumentMatchers.eq("Mario Rossi"),
                org.mockito.ArgumentMatchers.anyString()
        );
    }

    @Test
    void reinvioPerAccountInesistenteRispondeSempreMessaggioGenerico() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        when(utenti.findByEmailIgnoreCase("missing@example.com")).thenReturn(Optional.empty());

        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                mock(EmailVerificationTokenRepository.class),
                mock(EmailService.class)
        );

        var response = controller.resendVerification(
                new AuthController.ForgotPasswordRequest("missing@example.com"));

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Se l'indirizzo appartiene a un account non verificato, riceverai un nuovo link.",
                response.getBody());
    }

    @Test
    void reinvioPerAccountGiaVerificatoRispondeMessaggioGenerico() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        Utente utente = new Utente();
        utente.setEmail("utente@example.com");
        utente.setEmailVerificata(true);
        when(utenti.findByEmailIgnoreCase("utente@example.com")).thenReturn(Optional.of(utente));

        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                mock(EmailVerificationTokenRepository.class),
                mock(EmailService.class)
        );

        var response = controller.resendVerification(
                new AuthController.ForgotPasswordRequest("utente@example.com"));

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Se l'indirizzo appartiene a un account non verificato, riceverai un nuovo link.",
                response.getBody());
    }

    @Test
    void loginRifiutaAccountConEmailNonVerificata() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        Utente utente = new Utente();
        utente.setEmail("utente@example.com");
        utente.setPassword("hashed-password");
        utente.setEmailVerificata(false);
        when(utenti.findByEmailIgnoreCase("utente@example.com")).thenReturn(Optional.of(utente));
        when(encoder.matches("password123", "hashed-password")).thenReturn(true);

        AuthController controller = new AuthController(
                utenti,
                encoder,
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                mock(EmailVerificationTokenRepository.class),
                mock(EmailService.class)
        );

        var response = controller.login(new AuthController.LoginRequest(
                "utente@example.com", "password123"));

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
    }

    @Test
    void verificaEmailConTokenValidoEConsumaIlToken() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        EmailVerificationTokenRepository tokens = mock(EmailVerificationTokenRepository.class);
        EmailService emailService = mock(EmailService.class);
        Utente utente = new Utente();
        utente.setId(12L);
        utente.setEmail("utente@example.com");
        utente.setNome("Mario");
        utente.setRuolo("ROLE_USER");
        utente.setEmailVerificata(false);
        EmailVerificationToken token = new EmailVerificationToken();
        token.setToken("valid-token");
        token.setUtente(utente);
        token.setExpiryDate(new Date(System.currentTimeMillis() + 60_000));
        when(tokens.findByToken("valid-token")).thenReturn(Optional.of(token));

        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                tokens,
                emailService
        );

        var response = controller.verifyEmail(new AuthController.VerifyEmailRequest("valid-token"));

        assertEquals(HttpStatus.OK, response.getStatusCode());
        org.junit.jupiter.api.Assertions.assertTrue(utente.isEmailVerificata());
        assertEquals("ROLE_USER", utente.getRuolo());
        verify(utenti).save(utente);
        verify(tokens).delete(token);
        verify(emailService).sendWelcomeEmailAsync(
                org.mockito.ArgumentMatchers.eq("utente@example.com"),
                org.mockito.ArgumentMatchers.eq("Mario")
        );
    }

    @Test
    void reinvioCancellaIlTokenEsistentePrimaDiSalvarneUnoNuovo() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        EmailVerificationTokenRepository tokens = mock(EmailVerificationTokenRepository.class);
        EmailService emailService = mock(EmailService.class);
        Utente utente = new Utente();
        utente.setId(3L);
        utente.setEmail("utente@example.com");
        utente.setNome("Mario");
        utente.setEmailVerificata(false);
        when(utenti.findByEmailIgnoreCase("utente@example.com")).thenReturn(Optional.of(utente));
        when(tokens.save(org.mockito.ArgumentMatchers.any()))
                .thenAnswer(invocation -> invocation.getArgument(0));
        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                tokens,
                emailService
        );

        var response = controller.resendVerification(
                new AuthController.ForgotPasswordRequest("utente@example.com"));

        assertEquals(HttpStatus.OK, response.getStatusCode());
        var tokenOperations = inOrder(tokens);
        tokenOperations.verify(tokens).deleteByUtenteId(3L);
        tokenOperations.verify(tokens).save(org.mockito.ArgumentMatchers.any(EmailVerificationToken.class));
        verify(emailService).sendEmailVerification(
                org.mockito.ArgumentMatchers.eq("utente@example.com"),
                org.mockito.ArgumentMatchers.eq("Mario"),
                org.mockito.ArgumentMatchers.anyString()
        );
    }

    @Test
    void registrazioneRifiutaEmojiECaratteriInvisibiliNelNome() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        EmailService emailService = mock(EmailService.class);
        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                mock(EmailVerificationTokenRepository.class),
                emailService
        );

        var emojiResponse = controller.register(new AuthController.RegisterRequest(
                "Mario\u200dRossi", "Bianchi", "utente@example.com", "password123"));
        var joinedEmojiResponse = controller.register(new AuthController.RegisterRequest(
                "Mario 👨‍👩‍👧", "Bianchi", "utente2@example.com", "password123"));

        assertEquals(HttpStatus.BAD_REQUEST, emojiResponse.getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, joinedEmojiResponse.getStatusCode());
        verifyNoInteractions(utenti, emailService);
    }

    @Test
    void registrazioneRifiutaEmailTroppoLungaEPasswordConCaratteriInvisibili() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                mock(EmailVerificationTokenRepository.class),
                mock(EmailService.class)
        );
        String emailTroppoLunga = "a".repeat(245) + "@example.com";

        var emailResponse = controller.register(new AuthController.RegisterRequest(
                "Mario", "Rossi", emailTroppoLunga, "password123"));
        var passwordResponse = controller.register(new AuthController.RegisterRequest(
                "Mario", "Rossi", "utente@example.com", "password\u200d123"));

        assertEquals(HttpStatus.BAD_REQUEST, emailResponse.getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, passwordResponse.getStatusCode());
        verifyNoInteractions(utenti);
    }

    @Test
    void registrazioneRifiutaPasswordUnicodeOOgiemaiSenzaRequisiti() {
        UtenteRepository utenti = mock(UtenteRepository.class);
        AuthController controller = new AuthController(
                utenti,
                mock(PasswordEncoder.class),
                mock(JwtService.class),
                mock(PasswordResetTokenRepository.class),
                mock(EmailVerificationTokenRepository.class),
                mock(EmailService.class)
        );

        var circled = controller.register(new AuthController.RegisterRequest(
                "Mario", "Rossi", "utente@example.com", "Ⓗⓔⓛⓛⓞ1A!"));
        var combining = controller.register(new AuthController.RegisterRequest(
                "Mario", "Rossi", "utente@example.com", "H̲e̲llo̲1!A"));
        var weak = controller.register(new AuthController.RegisterRequest(
                "Mario", "Rossi", "utente@example.com", "password123"));

        assertEquals(HttpStatus.BAD_REQUEST, circled.getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, combining.getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, weak.getStatusCode());
        verifyNoInteractions(utenti);
    }
}