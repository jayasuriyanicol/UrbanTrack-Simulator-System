package it.urbantrack.server.dto;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonProperty;

import it.urbantrack.server.domain.*;
import jakarta.persistence.Column;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class PosizioneBusLoggerDTO extends PosizioneDTO {
	private LocalDateTime received;
	private RealGEZ velocitaMezzo;

	private StatoServizio statoServizio;

	private Integer idLineaAttiva;
	private String codiceLineaAttiva;
	private String nomeLineaAttiva;

	@Column(name = "id_fermata")
	@JsonProperty("id_fermata")
	private Integer idFermata;
}
