package it.urbantrack.server.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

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

             // ?TEMPORARY: Allow all requests without authentication for development purposes. 
             // TODO: Restrict .anyRequest() to .authenticated() before production deployment
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/socket/bus/**").permitAll() 
                .anyRequest().permitAll()
            );

        return http.build();
    }

    // *ENABLE: Global CORS configuration specifying allowed origins, methods, and headers
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // *CONFIG: Allow the specific origin of the Vite/React frontend
        configuration.setAllowedOrigins(List.of("http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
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