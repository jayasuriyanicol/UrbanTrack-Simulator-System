package it.urbantrack.server.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties; // <-- Assicurati che ci sia questo import
import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@IdClass(DepositoId.class)
public class Deposito {
    @Id
    private String nomeDeposito;

    @ManyToOne
    @JoinColumn(name = "comuneAppartenenza")
    @EqualsAndHashCode.Exclude
    @Id
    @JsonIgnoreProperties("depositi") 
    private Comune comune;
}