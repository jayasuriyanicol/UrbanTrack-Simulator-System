package it.urbantrack.server.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.ComuneDTO;
import it.urbantrack.server.entity.Comune;
import it.urbantrack.server.exception.EntityExistsException;
import it.urbantrack.server.exception.NotFoundException;
import it.urbantrack.server.repository.ComuneRepository;
import it.urbantrack.server.utility.mapper.ComuneMapper;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class ComuneServiceImpl implements ComuneService {
	@Autowired
	private ComuneRepository repoComuni;

	@Autowired
	private ComuneMapper mapper;

	private static final String err404 = "Non è stato possibile trovare un comune con nome %s";
	private static final String err409 = "Il comune %s è già presente";

	private Comune findOrThrow(String nomeComune) {
		return repoComuni.findById(nomeComune).orElseThrow(() -> new NotFoundException(String.format(err404, nomeComune)));
	}

	@Override
	public ComuneDTO registraComune(ComuneDTO comuneDaRegistrare) {
		if (repoComuni.existsById(comuneDaRegistrare.getNomeComune()))
			throw new EntityExistsException(String.format(err409, comuneDaRegistrare.getNomeComune()));

		Comune saved = repoComuni.save(mapper.toEntity(comuneDaRegistrare));

		return mapper.toDTO(saved);
	}

	@Override
	public ComuneDTO eliminaComune(String nomeComune) {
		Comune trovato = findOrThrow(nomeComune);
		ComuneDTO eliminato = mapper.toDTO(trovato);

		repoComuni.delete(trovato);

		return eliminato;
	}

	@Override
	public ComuneDTO cercaComune(String nomeComune) {
		return mapper.toDTO(findOrThrow(nomeComune));
	}
}
