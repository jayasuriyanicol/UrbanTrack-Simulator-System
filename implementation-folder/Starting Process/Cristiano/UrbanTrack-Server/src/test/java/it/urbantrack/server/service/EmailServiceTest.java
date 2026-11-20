package it.urbantrack.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import jakarta.mail.Session;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import java.io.ByteArrayOutputStream;
import java.net.UnknownHostException;
import java.util.Properties;
import java.nio.charset.StandardCharsets;

import org.junit.jupiter.api.Test;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;

class EmailServiceTest {

    @Test
    void inviaLinkConMittenteEIndirizzoFrontendConfigurati() throws Exception {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        BrevoEmailSender brevoEmailSender = mock(BrevoEmailSender.class);
        when(mailSender.createMimeMessage()).thenReturn(
                new MimeMessage(Session.getInstance(new Properties())));
        EmailService service = new EmailService(
                mailSender,
                brevoEmailSender,
                "urbantrack@example.com",
                "UrbanTrack Support Team",
                "https://urbantrack.example.com/",
                "smtp",
                "smtp.gmail.com",
                "urbantrack@example.com"
        );

        service.sendPasswordResetEmail("user@example.com", "reset-token");

        var message = org.mockito.ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender).send(message.capture());
        assertEquals("UrbanTrack Support Team",
                ((InternetAddress) message.getValue().getFrom()[0]).getPersonal());
        assertEquals("user@example.com", message.getValue().getAllRecipients()[0].toString());
        ByteArrayOutputStream rawMessage = new ByteArrayOutputStream();
        message.getValue().writeTo(rawMessage);
        String content = rawMessage.toString(StandardCharsets.UTF_8);
        assertTrue(content.contains(
                "https://urbantrack.example.com/reset-password?token=reset-token"));
        assertTrue(content.contains("background:#002147"));
    }

    @Test
    void nonInviaEmailSeLaConfigurazioneSmtpEssenzialeManca() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        BrevoEmailSender brevoEmailSender = mock(BrevoEmailSender.class);
        EmailService service = new EmailService(
                mailSender,
                brevoEmailSender,
                "",
                "UrbanTrack Support Team",
                "http://localhost:5173",
                "smtp",
                "",
                ""
        );

        assertThrows(IllegalStateException.class,
                () -> service.sendPasswordResetEmail("user@example.com", "reset-token"));
        verifyNoInteractions(mailSender);
    }

    @Test
    void ritentaInvioQuandoLaRisoluzioneDnsFallisceTemporaneamente() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        BrevoEmailSender brevoEmailSender = mock(BrevoEmailSender.class);
        doThrow(new MailException("DNS lookup failed", new UnknownHostException("smtp.gmail.com")) {})
                .doNothing()
                .when(mailSender)
                .send(org.mockito.ArgumentMatchers.any(MimeMessage.class));

        when(mailSender.createMimeMessage()).thenReturn(
                new MimeMessage(Session.getInstance(new Properties())));
        EmailService service = new EmailService(
                mailSender,
                brevoEmailSender,
                "urbantrack@example.com",
                "UrbanTrack Support Team",
                "http://localhost:5173",
                "smtp",
                "smtp.gmail.com",
                "urbantrack@example.com"
        );

        service.sendPasswordResetEmail("user@example.com", "reset-token");

        verify(mailSender, org.mockito.Mockito.times(2))
                .send(org.mockito.ArgumentMatchers.any(MimeMessage.class));
    }

    @Test
    void inviaAttraversoApiBrevoQuandoConfigurata() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        BrevoEmailSender brevoEmailSender = mock(BrevoEmailSender.class);
        EmailService service = new EmailService(
                mailSender,
                brevoEmailSender,
                "verified@example.com",
                "UrbanTrack Support Team",
                "https://urbantrack.example.com",
                "  BREVO \r",
                "smtp.gmail.com",
                "urbantrack@example.com"
        );

        service.sendPasswordResetEmail("user@example.com", "reset-token");

        verify(brevoEmailSender).send(
                org.mockito.ArgumentMatchers.eq("verified@example.com"),
                org.mockito.ArgumentMatchers.eq("UrbanTrack Support Team"),
                org.mockito.ArgumentMatchers.eq("user@example.com"),
                org.mockito.ArgumentMatchers.eq("UrbanTrack - Reset della password"),
                org.mockito.ArgumentMatchers.argThat(
                        text -> text.contains(
                                "https://urbantrack.example.com/reset-password?token=reset-token")),
                org.mockito.ArgumentMatchers.argThat(html ->
                        html.contains("UrbanTrack")
                                && html.contains(">U</td>")
                                && html.contains("background:#002147")
                                && html.contains("Reimposta password"))
        );
        verifyNoInteractions(mailSender);
    }

    @Test
    void inviaLinkDiVerificaConScadenzaDiVentiquattroOre() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        BrevoEmailSender brevoEmailSender = mock(BrevoEmailSender.class);
        EmailService service = new EmailService(
                mailSender,
                brevoEmailSender,
                "verified@example.com",
                "UrbanTrack Support Team",
                "https://urbantrack.example.com/",
                "brevo",
                "",
                ""
        );

        service.sendEmailVerification("user@example.com", "Mario", "verify-token");

        verify(brevoEmailSender).send(
                org.mockito.ArgumentMatchers.eq("verified@example.com"),
                org.mockito.ArgumentMatchers.eq("UrbanTrack Support Team"),
                org.mockito.ArgumentMatchers.eq("user@example.com"),
                org.mockito.ArgumentMatchers.eq("UrbanTrack - Verifica il tuo indirizzo email"),
                org.mockito.ArgumentMatchers.argThat(text ->
                        text.contains("https://urbantrack.example.com/verify-email?token=verify-token")
                                && text.contains("24 ore")),
                org.mockito.ArgumentMatchers.argThat(html ->
                        html.contains(">U</td>")
                                && !html.contains("<img")
                                && html.contains("Verifica email")
                                && html.contains("⚠️ Il link di verifica è valido per 24 ore"))
        );
        verifyNoInteractions(mailSender);
    }

    @Test
    void inviaEmailDiBenvenutoDopoLaVerifica() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        BrevoEmailSender brevoEmailSender = mock(BrevoEmailSender.class);
        EmailService service = new EmailService(
                mailSender,
                brevoEmailSender,
                "verified@example.com",
                "UrbanTrack Support Team",
                "https://urbantrack.example.com",
                "brevo",
                "",
                ""
        );

        service.sendWelcomeEmail("user@example.com", "Mario");

        verify(brevoEmailSender).send(
                org.mockito.ArgumentMatchers.eq("verified@example.com"),
                org.mockito.ArgumentMatchers.eq("UrbanTrack Support Team"),
                org.mockito.ArgumentMatchers.eq("user@example.com"),
                org.mockito.ArgumentMatchers.eq("Benvenuto su UrbanTrack"),
                org.mockito.ArgumentMatchers.argThat(text ->
                        text.contains("Ciao Mario")
                                && text.contains("il tuo account è attivo")),
                org.mockito.ArgumentMatchers.argThat(html ->
                        html.contains("Ciao Mario")
                                && html.contains("Apri UrbanTrack"))
        );
        verifyNoInteractions(mailSender);
    }

    @Test
    void nonUsaUnLogoLocaleNonRaggiungibileDalDestinatario() {
        BrevoEmailSender brevoEmailSender = mock(BrevoEmailSender.class);
        EmailService service = new EmailService(
                mock(JavaMailSender.class),
                brevoEmailSender,
                "verified@example.com",
                "UrbanTrack Support Team",
                "http://localhost:5173",
                "brevo",
                "",
                ""
        );

        service.sendWelcomeEmail("user@example.com", "Mario");

        verify(brevoEmailSender).send(
                org.mockito.ArgumentMatchers.eq("verified@example.com"),
                org.mockito.ArgumentMatchers.eq("UrbanTrack Support Team"),
                org.mockito.ArgumentMatchers.eq("user@example.com"),
                org.mockito.ArgumentMatchers.eq("Benvenuto su UrbanTrack"),
                org.mockito.ArgumentMatchers.anyString(),
                org.mockito.ArgumentMatchers.argThat(html ->
                        html.contains(">U</td>")
                                && html.contains("UrbanTrack")
                                && !html.contains("<img"))
        );
    }
}
