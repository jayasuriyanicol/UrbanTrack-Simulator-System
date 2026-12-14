package it.urbantrack.server.security;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 20)
public class RequestProtectionFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000;
    private static final int MAX_PUBLIC_REQUESTS = 30;
    private static final int MAX_REQUESTS = 600;
    private static final int MAX_BODY_BYTES = 64 * 1024;
    private static final int MAX_BUCKETS = 10_000;

    private final Map<String, RequestBucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        if (request.getContentLengthLong() > MAX_BODY_BYTES) {
            response.setStatus(HttpStatus.PAYLOAD_TOO_LARGE.value());
            response.setContentType("application/json");
            response.getWriter().write("{\"message\":\"Richiesta troppo grande.\"}");
            return;
        }

        long now = System.currentTimeMillis();
        String key = request.getRemoteAddr();
        if (buckets.size() >= MAX_BUCKETS) {
            buckets.entrySet().removeIf(entry -> entry.getValue().isExpired(now));
        }
        RequestBucket bucket = buckets.computeIfAbsent(key, ignored -> new RequestBucket(now));
        int limit = request.getRequestURI().startsWith("/api/auth/")
                ? MAX_PUBLIC_REQUESTS
                : MAX_REQUESTS;
        int remaining = bucket.remaining(now, limit);
        response.setHeader("RateLimit-Limit", String.valueOf(limit));
        response.setHeader("RateLimit-Remaining", String.valueOf(Math.max(0, remaining - 1)));
        response.setHeader("RateLimit-Reset", String.valueOf((bucket.resetAtMillis() + 999) / 1000));

        if (!bucket.accept(now, limit)) {
            long retryAfterSeconds = Math.max(1,
                    (bucket.resetAtMillis() - now + 999) / 1000);
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("RateLimit-Remaining", "0");
            response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));
            response.setContentType("application/json");
            response.getWriter().write("{\"message\":\"Troppe richieste. Riprova tra poco.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private static final class RequestBucket {
        private long windowStart;
        private int count;

        private RequestBucket(long windowStart) {
            this.windowStart = windowStart;
        }

        private synchronized boolean accept(long now, int limit) {
            if (now - windowStart > WINDOW_MS) {
                windowStart = now;
                count = 0;
            }
            return ++count <= limit;
        }

        private synchronized boolean isExpired(long now) {
            return now - windowStart > WINDOW_MS;
        }

        private synchronized int remaining(long now, int limit) {
            if (now - windowStart > WINDOW_MS) {
                return limit;
            }
            return Math.max(0, limit - count);
        }

        private synchronized long resetAtMillis() {
            return windowStart + WINDOW_MS;
        }
    }
}
