package it.urbantrack.server.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;

@Service
public class JwtService {
    
   // *TEMPORARY: Hardcoded secret key for JWT signing 
   // TODO : Important -> should be stored securely in production)
    private static final String SECRET_KEY = "UrbanTrackSuperSecretKeyPerIlLoginDeveEssereLungaAlmeno32Caratteri";

    private Key getSignInKey() {
        return Keys.hmacShaKeyFor(SECRET_KEY.getBytes());
    }

    public String generateToken(String email) {
        return Jwts.builder()
                .setSubject(email)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 24)) // Il token scade dopo 24 ore
                .signWith(getSignInKey(), SignatureAlgorithm.HS256)
                .compact();
    }
}