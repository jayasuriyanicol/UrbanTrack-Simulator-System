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
	private RealGEZ velocitaMezzo;

	@Enumerated(EnumType.STRING)
	private StatoServizio statoServizio;

	private LocalDateTime oraCapolinea;

	@OneToOne
	@JoinColumn(name = "id_bus")
	private AnagraficaBus bus;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "id_linea_attiva")
	private Linea lineaAttiva;

	public static PosizioneBusLogger createDefault(AnagraficaBus busCollegato) {
		PosizioneBusLogger loggerIniziale = new PosizioneBusLogger();

		loggerIniziale.setBus(busCollegato);
		loggerIniziale.setLatitudine(new Latitudine(0.0));
		loggerIniziale.setVelocitaMezzo(new RealGEZ(0.0));
		loggerIniziale.setStatoServizio(StatoServizio.FUORI_SERVIZIO);
		loggerIniziale.setLongitudine(new Longitudine(0.0));
		loggerIniziale.setReceived(LocalDateTime.now());

		return loggerIniziale;
	}
}
