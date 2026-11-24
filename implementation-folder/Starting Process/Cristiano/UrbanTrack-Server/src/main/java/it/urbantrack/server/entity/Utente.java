package it.urbantrack.server.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "utenti")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Utente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String nome; 
    
    @Column(nullable = false, length = 60, columnDefinition = "varchar(60) default ''")
    private String cognome = "";

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String ruolo;

    @Column(nullable = false, columnDefinition = "boolean default true")
    private boolean emailVerificata = true;
}