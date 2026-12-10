package it.urbantrack.server.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Async;
import jakarta.annotation.PostConstruct;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import java.io.UnsupportedEncodingException;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final int DNS_SEND_RETRIES = 2;
    private static final long DNS_RETRY_DELAY_MILLIS = 500;

    private final JavaMailSender mailSender;
    private final String senderAddress;
    private final String senderName;
    private final String frontendUrl;
    private final String logoUrl;
    private final String provider;
    private final String smtpHost;
    private final String smtpUsername;
    private final BrevoEmailSender brevoEmailSender;

    public EmailService(
            JavaMailSender mailSender,
            BrevoEmailSender brevoEmailSender,
            @Value("${urbantrack.mail.from:}") String senderAddress,
            @Value("${urbantrack.mail.sender-name:UrbanTrack Support Team}") String senderName,
            @Value("${urbantrack.mail.frontend-url:http://localhost:5173}") String frontendUrl,
            @Value("${urbantrack.mail.logo-url:}") String logoUrl,
            @Value("${urbantrack.mail.provider:smtp}") String provider,
            @Value("${spring.mail.host:}") String smtpHost,
            @Value("${spring.mail.username:}") String smtpUsername
    ) {
        this.mailSender = mailSender;
        this.brevoEmailSender = brevoEmailSender;
        this.senderAddress = senderAddress;
        this.senderName = senderName;
        this.frontendUrl = selectFrontendUrl(frontendUrl);
        this.logoUrl = logoUrl == null || logoUrl.isBlank()
                ? this.frontendUrl + "/assets/urbantrack-logo-navy.png"
                : logoUrl.trim();
        this.provider = provider == null ? "smtp" : provider.trim().toLowerCase(Locale.ROOT);
        this.smtpHost = smtpHost;
        this.smtpUsername = smtpUsername;
    }

    @PostConstruct
    void warmUpSmtpDnsCache() {
        log.info("Password reset email provider selected: {}.", provider);
        if (!"smtp".equals(provider) || smtpHost.isBlank()) {
            return;
        }

        try {
            InetAddress.getAllByName(smtpHost);
            log.info("SMTP hostname resolved during startup.");
        } catch (UnknownHostException exception) {
            log.warn("SMTP hostname could not be resolved during startup; email delivery may fail.",
                    exception);
        }
    }

    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        String link = buildFrontendLink("/reset-password", resetToken);
        String text = "Ciao,\n\n" +
                "Hai richiesto il reset della password per il tuo pannello UrbanTrack.\n\n" +
                "Clicca sul link sottostante per impostare una nuova password:\n" +
                link + "\n\n" +
                "ATTENZIONE: Questo link scadrà in 15 minuti per motivi di sicurezza.\n\n" +
                "Se non hai richiesto tu il reset, ignora questa email.\n\n" +
                "Saluti,\n" + senderName;

        sendEmail(toEmail, "UrbanTrack - Reset della password", text,
                buildHtmlEmail("Reimposta la tua password",
                        "<p>Hai richiesto di reimpostare la password del tuo account UrbanTrack.</p>",
                        "Reimposta password", link,
                        "Per sicurezza, il link scade tra 15 minuti. Se non hai richiesto tu il reset, ignora questa email."));
    }

    public void sendEmailVerification(String toEmail, String name, String verificationToken) {
        String link = buildFrontendLink("/verify-email", verificationToken);
        String text = "Ciao " + name + ",\n\n" +
                "Conferma il tuo indirizzo email per completare la registrazione a UrbanTrack:\n" +
                link + "\n\n" +
                "Questo link scadrà tra 24 ore.\n\n" +
                "Se non hai creato tu questo account, ignora questa email.\n\n" +
                "Saluti,\n" + senderName;

        sendEmail(toEmail, "UrbanTrack - Verifica il tuo indirizzo email", text,
                buildHtmlEmail("Conferma il tuo indirizzo email",
                        "<p>Ciao " + escapeHtml(name) + ",</p>"
                                + "<p>Conferma il tuo indirizzo email per completare la registrazione e iniziare a usare UrbanTrack.</p>",
                        "Verifica email", link,
                        "⚠️ Il link di verifica è valido per 24 ore. Se non hai creato tu questo account, ignora questa email."));
    }

    public void sendWelcomeEmail(String toEmail, String name) {
        String text = "Ciao " + name + ",\n\n" +
                "Benvenuto su UrbanTrack! Il tuo indirizzo email è stato verificato e il tuo account è attivo.\n\n" +
                "Ora puoi accedere alla piattaforma e iniziare a usare i servizi UrbanTrack.\n\n" +
                "Se non hai completato tu la registrazione, contatta il supporto.\n\n" +
                "Buon viaggio,\n" + senderName;

        sendEmail(toEmail, "Benvenuto su UrbanTrack", text,
                buildHtmlEmail("Benvenuto a bordo!",
                        "<p>Ciao " + escapeHtml(name) + ",</p>"
                                + "<p>Il tuo indirizzo email è stato verificato e il tuo account è attivo.</p>"
                                + "<p>Ora puoi accedere alla piattaforma e scoprire UrbanTrack.</p>",
                        "Apri UrbanTrack", frontendUrl.replaceAll("/+$", ""),
                        "Se non hai completato tu la registrazione, contatta il nostro supporto."));
    }

    @Async
    public void sendWelcomeEmailAsync(String toEmail, String name) {
        try {
            sendWelcomeEmail(toEmail, name);
        } catch (RuntimeException exception) {
            log.error("Async welcome email delivery failed.", exception);
        }
    }

    private String selectFrontendUrl(String configuredUrls) {
        if (configuredUrls == null || configuredUrls.isBlank()) {
            return "http://localhost:5173";
        }
        String[] urls = configuredUrls.split("\\s*,\\s*");
        for (String url : urls) {
            if (url.startsWith("https://")) {
                return url.replaceAll("/+$", "");
            }
        }
        return urls[0].replaceAll("/+$", "");
    }

    private String buildFrontendLink(String path, String token) {
        String baseUrl = frontendUrl.replaceAll("/+$", "");
        return baseUrl + path + "?token=" + token;
    }

    private String buildHtmlEmail(
            String heading, String body, String actionLabel, String actionUrl, String notice) {
        return """
                <!doctype html>
                <html lang="it">
                <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
                <body style="margin:0;padding:0;background:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:#243247;">
                  <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="background:#f2f5f9;padding:32px 12px;">
                    <tr><td align="center">
                      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%%;background:#ffffff;border-radius:14px;overflow:hidden;">
                        <tr><td style="background:#002147;padding:24px 32px;text-align:center;">
                          <img src="%s" alt="UrbanTrack" width="220"
                               style="display:block;width:220px;max-width:80%%;height:auto;margin:0 auto;border:0;outline:none;text-decoration:none;">
                        </td></tr>
                        <tr><td style="padding:36px 36px 24px;">
                          <h1 style="margin:0 0 20px;color:#002147;font-size:25px;line-height:1.3;">%s</h1>
                          <div style="font-size:16px;line-height:1.65;color:#38475b;">%s</div>
                          <p style="margin:24px 0 28px;">
                            <a href="%s" style="display:inline-block;background:#087e8b;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:8px;">%s</a>
                          </p>
                          <p style="margin:0;padding:14px 16px;background:#f2f5f9;border-radius:8px;font-size:13px;line-height:1.55;color:#526174;">%s</p>
                        </td></tr>
                        <tr><td style="padding:20px 36px 28px;border-top:1px solid #e7ecf2;color:#748195;font-size:12px;line-height:1.6;">
                          <strong style="color:#002147;">%s</strong><br>
                          Questo messaggio è stato inviato automaticamente dal team UrbanTrack.
                        </td></tr>
                      </table>
                    </td></tr>
                  </table>
                </body>
                </html>
                """.formatted(escapeHtml(logoUrl), escapeHtml(heading), body,
                escapeHtml(actionUrl), escapeHtml(actionLabel), escapeHtml(notice),
                escapeHtml(senderName));
    }

    private String escapeHtml(String value) {
        return value.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    private void sendEmail(String toEmail, String subject, String text, String html) {
        if ("brevo".equals(provider)) {
            brevoEmailSender.send(
                    senderAddress, senderName, toEmail, subject, text, html);
            log.info("Brevo API accepted email.");
            return;
        }

        if (!"smtp".equals(provider)) {
            throw new IllegalStateException(
                    "Unsupported email provider. Set MAIL_PROVIDER to 'smtp' or 'brevo'.");
        }
        if (smtpHost.isBlank() || smtpUsername.isBlank() || senderAddress.isBlank()) {
            throw new IllegalStateException(
                    "Password reset email is not configured. Set MAIL_HOST, MAIL_USERNAME and MAIL_FROM."
            );
        }

        MimeMessage message = mailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(
                    message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(senderAddress, senderName);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(text, html);
        } catch (MessagingException | UnsupportedEncodingException exception) {
            throw new IllegalStateException("Could not compose UrbanTrack email.", exception);
        }

        sendWithDnsRetry(message);
        log.info("SMTP server accepted email.");
    }

    private void sendWithDnsRetry(MimeMessage message) {
        for (int attempt = 0; ; attempt++) {
            try {
                mailSender.send(message);
                return;
            } catch (MailException exception) {
                if (attempt >= DNS_SEND_RETRIES || !hasUnknownHostCause(exception)) {
                    throw exception;
                }

                log.warn("SMTP hostname lookup failed; retrying email delivery ({}/{}).",
                        attempt + 1, DNS_SEND_RETRIES);
                try {
                    Thread.sleep(DNS_RETRY_DELAY_MILLIS);
                } catch (InterruptedException interrupted) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException(
                            "Interrupted while retrying password reset email delivery.", interrupted);
                }
            }
        }
    }

    private boolean hasUnknownHostCause(Throwable failure) {
        for (Throwable cause = failure; cause != null; cause = cause.getCause()) {
            if (cause instanceof UnknownHostException) {
                return true;
            }
        }
        return false;
    }
}