package it.urbantrack.server.security;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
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
    private final Object bucketCreationLock = new Object();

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
        boolean authRequest = request.getRequestURI().startsWith("/api/auth/");
        String key = request.getRemoteAddr() + (authRequest ? ":auth" : ":api");
        RequestBucket bucket = bucketFor(key, now);
        if (bucket == null) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", "60");
            response.setContentType("application/json");
            response.getWriter().write("{\"message\":\"Troppi client simultanei. Riprova tra poco.\"}");
            return;
        }
        int limit = authRequest ? MAX_PUBLIC_REQUESTS : MAX_REQUESTS;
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

        HttpServletRequest requestWithBoundedBody = request;
        if (request.getContentLengthLong() < 0) {
            byte[] body = request.getInputStream().readNBytes(MAX_BODY_BYTES + 1);
            if (body.length > MAX_BODY_BYTES) {
                payloadTooLarge(response);
                return;
            }
            requestWithBoundedBody = new ReusableBodyRequest(request, body);
        }

        filterChain.doFilter(requestWithBoundedBody, response);
    }

    private RequestBucket bucketFor(String key, long now) {
        synchronized (bucketCreationLock) {
            RequestBucket existing = buckets.get(key);
            if (existing != null) return existing;
            if (buckets.size() >= MAX_BUCKETS) {
                for (Map.Entry<String, RequestBucket> entry : buckets.entrySet()) {
                    if (entry.getValue().isExpired(now)) {
                        buckets.remove(entry.getKey(), entry.getValue());
                    }
                    if (buckets.size() < MAX_BUCKETS) break;
                }
                if (buckets.size() >= MAX_BUCKETS) return null;
            }
            RequestBucket created = new RequestBucket(now);
            buckets.put(key, created);
            return created;
        }
    }

    private void payloadTooLarge(HttpServletResponse response) throws IOException {
        response.setStatus(HttpStatus.PAYLOAD_TOO_LARGE.value());
        response.setContentType("application/json");
        response.getWriter().write("{\"message\":\"Richiesta troppo grande.\"}");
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

    private static final class ReusableBodyRequest extends HttpServletRequestWrapper {
            private final byte[] body;

            private ReusableBodyRequest(HttpServletRequest request, byte[] body) {
                super(request);
                this.body = body;
            }

            @Override
            public ServletInputStream getInputStream() {
                ByteArrayInputStream input = new ByteArrayInputStream(body);
                return new ServletInputStream() {
                    @Override
                    public int read() {
                        return input.read();
                    }

                    @Override
                    public boolean isFinished() {
                        return input.available() == 0;
                    }

                    @Override
                    public boolean isReady() {
                        return true;
                    }

                    @Override
                    public void setReadListener(ReadListener readListener) {
                    }
                };
            }

            @Override
            public java.io.BufferedReader getReader() {
                return new java.io.BufferedReader(
                        new InputStreamReader(getInputStream(), java.nio.charset.StandardCharsets.UTF_8));
            }

            @Override
            public int getContentLength() {
                return body.length;
            }

            @Override
            public long getContentLengthLong() {
                return body.length;
        }
    }
}
