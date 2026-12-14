package it.urbantrack.server.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import it.urbantrack.server.security.JwtAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    @Value("${urbantrack.frontend-url:http://localhost:5173,https://urbantrack.eu}")
    private String frontendUrl;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // *CONFIG: Disable CSRF (Cross-Site Request Forgery) as it is not needed for stateless JWT APIs
            .csrf(csrf -> csrf.disable())
            
            // *ENABLE: Apply custom CORS configuration to allow cross-origin requests from the React frontend
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            
            // *CONFIG: Enforce stateless session management, as authentication state is handled via JWT tokens
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            
            // *DISABLE: Turn off default HTTP Basic and Form Login, which are unsuitable for REST APIs
            .httpBasic(basic -> basic.disable())
            .formLogin(form -> form.disable())

            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/auth/register",
                    "/api/auth/verify-email",
                    "/api/auth/resend-verification",
                    "/api/auth/login",
                    "/api/auth/forgot-password",
                    "/api/auth/reset-password"
                ).permitAll()
                .requestMatchers("/api/auth/profile").authenticated()
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers("/socket/bus/**").permitAll()
                // *By request construction of the steps
                .requestMatchers(HttpMethod.GET, "/api/bus/**", "/api/linee/**", "/api/fermate/**").permitAll()
                .requestMatchers(HttpMethod.PUT, "/api/bus/*/posizione", "/api/bus/*/posizione/**").permitAll()
                .requestMatchers(HttpMethod.PATCH, "/api/bus/*/posizione", "/api/bus/*/posizione/**").permitAll()
                .requestMatchers(HttpMethod.POST,
                    "/api/bus", "/api/comuni", "/api/comuni/*/depositi",
                    "/api/fermate", "/api/linee", "/api/linee/*/fermate/*"
                ).hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/linee/*/fermate").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE,
                    "/api/bus/*", "/api/comuni/*", "/api/comuni/*/depositi/*",
                    "/api/fermate/*", "/api/linee/*"
                ).hasRole("ADMIN")
                .requestMatchers("/api/simulatore/**", "/api/turni/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // *ENABLE: Global CORS configuration specifying allowed origins, methods, and headers
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // *CONFIG: Allow configured production and local development origins
        configuration.setAllowedOrigins(List.of(frontendUrl.split("\\s*,\\s*")));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of(
                "Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    // *CONFIG: Register BCrypt as the standard PasswordEncoder for securely hashing user passwords
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}