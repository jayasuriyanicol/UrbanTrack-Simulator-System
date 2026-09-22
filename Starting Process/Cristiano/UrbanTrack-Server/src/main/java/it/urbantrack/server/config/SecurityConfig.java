package it.urbantrack.server.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // ?TEMPORARY: Disable Spring Security's default security features for REST APIs
            .csrf(csrf -> csrf.disable())
            
            // *ABLE: Enable CORS configuration for REST APIs
            .cors(cors -> cors.configure(http))
            
            // ?TEMPORARY: Disable HTTP Basic and Form Logi  n for REST APIs
            .httpBasic(basic -> basic.disable())
            .formLogin(form -> form.disable())
            
            // ?TEMPORARY: Allow all requests without authentication for REST APIs
            .authorizeHttpRequests(auth -> auth
                .anyRequest().permitAll()
            );

        return http.build();
    }

    // TODO: Implement JWT authentication and authorization for REST APIs
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}