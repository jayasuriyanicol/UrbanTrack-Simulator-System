package it.urbantrack.server.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Comune {
	@Id
	private String nomeComune;

	public Comune() {}

	public Comune(String nome) {
		this.nomeComune = nome;
	}

	public String getNomeComune() {
		return nomeComune;
	}

	public void setNomeComune(String nome) {
		this.nomeComune = nome;
	}
}
