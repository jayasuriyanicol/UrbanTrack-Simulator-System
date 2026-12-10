package it.urbantrack.server.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
@Component
public class BrevoEmailSender {

    private final HttpClient httpClient;
    private final String apiUrl;
    private final String apiKey;

    public BrevoEmailSender(
            @Value("${urbantrack.mail.brevo.api-url}") String apiUrl,
            @Value("${urbantrack.mail.brevo.api-key:}") String apiKey
    ) {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
        this.apiUrl = apiUrl;
        this.apiKey = normalizeApiKey(apiKey);
    }

    private String normalizeApiKey(String value) {
        if (value == null) {
            return "";
        }
        String normalized = value.trim();
        if (normalized.length() >= 2
                && ((normalized.startsWith("\"") && normalized.endsWith("\""))
                || (normalized.startsWith("'") && normalized.endsWith("'")))) {
            normalized = normalized.substring(1, normalized.length() - 1).trim();
        }
        return normalized;
    }

    public void send(
            String senderAddress, String senderName, String toEmail,
            String subject, String text, String html) {
        if (apiKey.isBlank()) {
            throw new IllegalStateException(
                    "Brevo email is selected but BREVO_API_KEY is not configured."
            );
        }
        if (apiKey.chars().anyMatch(Character::isISOControl)) {
            throw new IllegalStateException(
                    "BREVO_API_KEY contains invalid control characters; check the local .env formatting."
            );
        }
        if (senderAddress.isBlank()) {
            throw new IllegalStateException(
                    "Brevo email requires MAIL_FROM to be a verified sender address."
            );
        }

        HttpRequest request = HttpRequest.newBuilder(URI.create(apiUrl))
                .timeout(Duration.ofSeconds(15))
                .header("api-key", apiKey)
                .header("accept", "application/json")
                .header("content-type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(toJson(
                        senderAddress, senderName, toEmail, subject, text, html)))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(
                    request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String brevoResponse = redactSensitiveResponse(response.body());
                if (response.statusCode() == 401) {
                    throw new IllegalStateException(
                            "Brevo rejected authentication (HTTP 401). Verify BREVO_API_KEY, and reload the backend after changing .env."
                                    + (brevoResponse.isBlank() ? "" : " Brevo: " + brevoResponse));
                }
                if (response.statusCode() == 403) {
                    throw new IllegalStateException(
                            "Brevo denied email sending (HTTP 403). Verify sender authorization and API key permissions."
                                    + (brevoResponse.isBlank() ? "" : " Brevo: " + brevoResponse));
                }
                throw new IllegalStateException(
                        "Brevo rejected the email request (HTTP " + response.statusCode() + ")."
                                + (brevoResponse.isBlank() ? "" : " Brevo: " + brevoResponse));
            }
        } catch (IOException exception) {
            throw new IllegalStateException("Could not reach the Brevo email API.", exception);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Brevo email delivery was interrupted.", exception);
        }
    }

    private String toJson(
            String sender, String senderName, String recipient,
            String subject, String text, String html) {
        return "{\"sender\":{\"name\":\"" + escapeJson(senderName)
                + "\",\"email\":\"" + escapeJson(sender) + "\"},"
                + "\"to\":[{\"email\":\"" + escapeJson(recipient) + "\"}],"
                + "\"subject\":\"" + escapeJson(subject) + "\","
                + "\"textContent\":\"" + escapeJson(text) + "\","
                + "\"htmlContent\":\"" + escapeJson(html) + "\"}";
    }

    private String escapeJson(String value) {
        StringBuilder escaped = new StringBuilder(value.length());
        for (int i = 0; i < value.length(); i++) {
            char character = value.charAt(i);
            switch (character) {
                case '"' -> escaped.append("\\\"");
                case '\\' -> escaped.append("\\\\");
                case '\b' -> escaped.append("\\b");
                case '\f' -> escaped.append("\\f");
                case '\n' -> escaped.append("\\n");
                case '\r' -> escaped.append("\\r");
                case '\t' -> escaped.append("\\t");
                default -> {
                    if (character < 0x20) {
                        escaped.append(String.format("\\u%04x", (int) character));
                    } else {
                        escaped.append(character);
                    }
                }
            }
        }
        return escaped.toString();
    }

    private String redactSensitiveResponse(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return "";
        }
        String redacted = responseBody.replace(apiKey, "[REDACTED]").replace("\n", " ").trim();
        return redacted.length() <= 500 ? redacted : redacted.substring(0, 500) + "…";
    }
}