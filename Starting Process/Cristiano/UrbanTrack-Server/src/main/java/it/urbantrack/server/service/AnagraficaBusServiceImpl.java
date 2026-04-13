package it.urbantrack.server.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.AnagraficaBusMapper;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class AnagraficaBusServiceImpl implements AnagraficaBusService {
	@Autowired
	private EntityFinder find;

	@Autowired
	private AnagraficaBusRepository repoBus;

	@Autowired
	private AnagraficaBusMapper mapper;

	@Override
	public AnagraficaBusDTO registraBus(RegistraBusDTO nuovoBus) {
		find.depositoOrThrow(nuovoBus.getDepositoAppartenenza().getComune().getNomeComune(), nuovoBus.getDepositoAppartenenza().getNomeDeposito());
		AnagraficaBus saved = repoBus.save(mapper.toEntity(nuovoBus));

		return mapper.toDTO(saved);
	}

	@Override
	public AnagraficaBusDTO cercaBus(Integer idBus) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public List<AnagraficaBusDTO> cercaBusDelDeposito(String nomeDeposito) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public AnagraficaBusDTO eliminaBus(Integer idBus) {
		// TODO Auto-generated method stub
		return null;
	}

}
