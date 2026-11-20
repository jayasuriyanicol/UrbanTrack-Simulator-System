package it.urbantrack.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

class BrevoEmailSenderTest {

    @Test
    void rimuoveSpaziEAccapoDallaChiavePrimaDiCreareHeaderApi() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        AtomicReference<String> apiKeyHeader = new AtomicReference<>();
        AtomicReference<String> requestBody = new AtomicReference<>();
        server.createContext("/email", exchange -> {
            apiKeyHeader.set(exchange.getRequestHeaders().getFirst("api-key"));
            requestBody.set(new String(exchange.getRequestBody().readAllBytes(),
                    StandardCharsets.UTF_8));
            exchange.sendResponseHeaders(201, -1);
            exchange.close();
        });
        server.start();

        try {
            BrevoEmailSender sender = new BrevoEmailSender(
                    "http://127.0.0.1:" + server.getAddress().getPort() + "/email",
                    "  test-api-key\r\n"
            );

            sender.send("sender@example.com", "UrbanTrack Support Team",
                    "user@example.com", "Reset", "Line one\nLine two", "<p>Line one</p>");

            assertEquals("test-api-key", apiKeyHeader.get());
            assertTrue(requestBody.get().contains("\"textContent\":\"Line one\\nLine two\""));
            assertTrue(requestBody.get().contains("\"name\":\"UrbanTrack Support Team\""));
            assertTrue(requestBody.get().contains("\"htmlContent\":\"<p>Line one</p>\""));
        } finally {
            server.stop(0);
        }
    }
}
