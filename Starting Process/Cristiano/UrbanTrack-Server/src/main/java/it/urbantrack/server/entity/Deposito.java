package it.urbantrack.server.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Deposito {
	@Id
	private String nomeDeposito;

	@ManyToOne
	@JoinColumn(name = "nomeComune")
	private Comune comune;

	public Deposito() {
	}

	public Deposito(String nomeDeposito, Comune comune) {
		this.nomeDeposito = nomeDeposito;
		this.comune = comune;
	}

	public String getNomeDeposito() {
		return nomeDeposito;
	}

	public void setNomeDeposito(String nomeDeposito) {
		this.nomeDeposito = nomeDeposito;
	}

	public Comune getComune() {
		return comune;
	}

	public void setComune(Comune comune) {
		this.comune = comune;
	}
}
