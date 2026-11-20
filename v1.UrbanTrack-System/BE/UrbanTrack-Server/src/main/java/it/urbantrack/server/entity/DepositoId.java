package it.urbantrack.server.entity;

import java.io.Serializable;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DepositoId implements Serializable {
	private String nomeDeposito;
	private String comune;
}
