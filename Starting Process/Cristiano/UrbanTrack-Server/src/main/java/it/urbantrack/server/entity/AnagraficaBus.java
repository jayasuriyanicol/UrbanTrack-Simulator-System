package it.urbantrack.server.entity;

import it.urbantrack.server.domain.*;
import jakarta.persistence.*;

@Entity
public class AnagraficaBus {
	@Id
	private int idBus;

	private IdentificatoreAziendale matricolaBus;
	private String targa;
	private IntGZ annoImmatricolazione;
	private String modello;
	private IntGZ capienzaMassima;

	@Enumerated(EnumType.STRING)
	private statoMezzo stato;

	@ManyToOne
	@JoinColumn(name = "nomeDeposito")
	private Deposito depositoAppartenenza;

	public AnagraficaBus() {
	}

	public AnagraficaBus(int idBus, IdentificatoreAziendale matricolaBus, String targa, IntGZ annoImmatricolazione,
			String modello, IntGZ capienzaMassima, statoMezzo stato, Deposito depositoAppartenenza) {
		this.idBus = idBus;
		this.matricolaBus = matricolaBus;
		this.targa = targa;
		this.annoImmatricolazione = annoImmatricolazione;
		this.modello = modello;
		this.capienzaMassima = capienzaMassima;
		this.stato = stato;
		this.depositoAppartenenza = depositoAppartenenza;
	}

	public int getIdBus() {
		return idBus;
	}

	public void setIdBus(int idBus) {
		this.idBus = idBus;
	}

	public IdentificatoreAziendale getMatricolaBus() {
		return matricolaBus;
	}

	public void setMatricolaBus(IdentificatoreAziendale matricolaBus) {
		this.matricolaBus = matricolaBus;
	}

	public String getTarga() {
		return targa;
	}

	public void setTarga(String targa) {
		this.targa = targa;
	}

	public IntGZ getAnnoImmatricolazione() {
		return annoImmatricolazione;
	}

	public void setAnnoImmatricolazione(IntGZ annoImmatricolazione) {
		this.annoImmatricolazione = annoImmatricolazione;
	}

	public String getModello() {
		return modello;
	}

	public void setModello(String modello) {
		this.modello = modello;
	}

	public IntGZ getCapienzaMassima() {
		return capienzaMassima;
	}

	public void setCapienzaMassima(IntGZ capienzaMassima) {
		this.capienzaMassima = capienzaMassima;
	}

	public statoMezzo getStato() {
		return stato;
	}

	public void setStato(statoMezzo stato) {
		this.stato = stato;
	}

	public Deposito getDepositoAppartenenza() {
		return depositoAppartenenza;
	}

	public void setDepositoAppartenenza(Deposito depositoAppartenenza) {
		this.depositoAppartenenza = depositoAppartenenza;
	}
}
