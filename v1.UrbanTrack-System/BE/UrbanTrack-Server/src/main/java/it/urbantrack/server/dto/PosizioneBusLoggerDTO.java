package it.urbantrack.server.dto;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonSetter;

import it.urbantrack.server.domain.*;
import jakarta.persistence.Column;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class PosizioneBusLoggerDTO extends PosizioneDTO {
	@JsonIgnore
	private LocalDateTime received;
	private RealGEZ velocitaMezzo;

	private StatoServizio statoServizio;

	private Integer idLineaAttiva;
	private String codiceLineaAttiva;
	private String nomeLineaAttiva;

	@Column(name = "id_fermata")
	@JsonProperty("id_fermata")
	private Integer idFermata;

	@JsonProperty("received")
	public OffsetDateTime getReceivedIso() {
		return received == null
				? null
				: received.atZone(ZoneId.systemDefault()).toOffsetDateTime();
	}

	@JsonIgnore
	public LocalDateTime getReceived() {
		return received;
	}

	@JsonSetter("received")
	public void setReceived(LocalDateTime received) {
		this.received = received;
	}
}
