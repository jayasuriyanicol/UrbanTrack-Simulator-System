package it.urbantrack.server.entity;

import java.time.LocalDateTime;

import it.urbantrack.server.domain.*;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PosizioneBusLogger {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer idLog;

	private Latitudine latitudine;
	private Longitudine longitudine;
	private LocalDateTime received;
	private IntGEZ velocitaMezzo;

	@Enumerated(EnumType.STRING)
	private StatoServizio stato;

	@OneToOne
	@JoinColumn(name = "id_bus")
	private AnagraficaBus idBus;
}
