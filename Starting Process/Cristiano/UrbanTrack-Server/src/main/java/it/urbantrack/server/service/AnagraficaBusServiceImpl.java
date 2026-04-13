package it.urbantrack.server.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.*;
import it.urbantrack.server.entity.AnagraficaBus;
import it.urbantrack.server.entity.Comune;
import it.urbantrack.server.entity.Deposito;
import it.urbantrack.server.exception.NotFoundException;
import it.urbantrack.server.repository.AnagraficaBusRepository;
import it.urbantrack.server.repository.ComuneRepository;
import it.urbantrack.server.utility.mapper.AnagraficaBusMapper;
import it.urbantrack.server.utility.mapper.DepositoMapper;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class AnagraficaBusServiceImpl implements AnagraficaBusService {
	@Autowired
	private AnagraficaBusRepository repoBus;

	@Autowired
	private ComuneRepository repoComuni;

	@Autowired
	private AnagraficaBusMapper mapperB;

	@Autowired
	private DepositoMapper mapperD;

	private static final String err404_bus = "Non è stato possibile trovare un bus con id %d";
	private static final String err404_comune = "Non è stato possibile trovare un comune con nome %s";
	private static final String err404_deposito = "Non è stato possibile trovare un deposito chiamato %s del comune %s";

	private AnagraficaBus findOrThrow(Integer idBus) {
		return repoBus.findById(idBus).orElseThrow(() -> new NotFoundException(String.format(err404_bus, idBus)));
	}

	private Comune findOrThrow(String nomeComune) {
		return repoComuni.findById(nomeComune).orElseThrow(() -> new NotFoundException(String.format(err404_comune, nomeComune)));
	}

	private Deposito findOrThrow(String nomeComune, String nomeDeposito) {
		Comune comuneDeposito = findOrThrow(nomeComune);
		Deposito entityDeposito = mapperD.toEntity(new DepositoNomeDTO(nomeDeposito), new ComuneNomeDTO(nomeComune));

		if (!comuneDeposito.getDepositi().contains(entityDeposito))
			throw new NotFoundException(String.format(err404_deposito, nomeDeposito, nomeComune));

		return entityDeposito;
	}

	@Override
	public AnagraficaBusDTO registraBus(RegistraBusDTO nuovoBus) {
		Deposito entityDeposito = findOrThrow(nuovoBus.getDepositoAppartenenza().getComune().getNomeComune(), nuovoBus.getDepositoAppartenenza().getNomeDeposito());
		AnagraficaBus saved = repoBus.save(mapperB.toEntity(nuovoBus));

		return mapperB.toDTO(saved);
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
