package it.urbantrack.server.service;

import java.util.Collection;

import it.urbantrack.server.dto.*;

public interface AnagraficaBusService {
	public AnagraficaBusDTO registraBus(RegistraBusDTO nuovoBus);

	public DettagliBusDTO cercaBus(Integer idBus);

	public Collection<AnagraficaBusDTO> cercaBusDelDeposito(String nomeDeposito);

	public AnagraficaBusDTO eliminaBus(Integer idBus);

	public Collection<MonitoraggioBusDTO> cercaTutteLePosizioni();
}
