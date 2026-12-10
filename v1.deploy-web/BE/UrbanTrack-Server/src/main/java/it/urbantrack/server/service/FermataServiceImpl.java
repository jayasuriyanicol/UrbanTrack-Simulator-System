package it.urbantrack.server.service;

import java.util.Collection;
import java.util.Locale;

import org.springframework.context.MessageSource;
import org.springframework.stereotype.Service;

import it.urbantrack.server.dto.FermataDTO;
import it.urbantrack.server.dto.RegistraFermataDTO;
import it.urbantrack.server.entity.Comune;
import it.urbantrack.server.entity.Fermata;
import it.urbantrack.server.exception.ConflictException;
import it.urbantrack.server.repository.FermataRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.FermataMapper;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class FermataServiceImpl implements FermataService {

	final FermataRepository repoFermata;

	final EntityFinder find;

	
	final FermataMapper mapper;

	
	final MessageSource messageSource;

	@Override
	public FermataDTO registraFermata(RegistraFermataDTO fermataDaRegistrare) {
		Comune comuneTrovato = find.comuneOrThrow(fermataDaRegistrare.getComuneAppartenenza());

		Fermata toSave = mapper.toEntity(fermataDaRegistrare);

		toSave.setComuneAppartenenza(comuneTrovato);

		Fermata saved = repoFermata.save(toSave);

		return mapper.toDTO(saved);
	}

	@Override
	public FermataDTO eliminaFermata(Integer idFermata) {
		Fermata found = find.fermataOrThrow(idFermata);

		if (found.getLineePercorrenti().size() > 0)
			throw new ConflictException(messageSource.getMessage("error.fermata.cannot_be_deleted",
					new Object[] { found.getNomeFermata() }, Locale.ITALIAN));

		FermataDTO deleted = mapper.toDTO(found);
		repoFermata.deleteById(idFermata);

		return deleted;
	}

	@Override
	public FermataDTO cercaFermata(Integer idFermata) {
		return mapper.toDTO(find.fermataOrThrow(idFermata));
	}

	@Override
	public Collection<FermataDTO> tutteLeFermate() {
		return mapper.toDTO(repoFermata.findAll());
	}

	@Override
	public Collection<FermataDTO> tutteLeFermateDelComune(String nomeComune) {
		return tutteLeFermate().stream().filter((fermata) -> (fermata.getComuneAppartenenza().equals(nomeComune)))
				.toList();
	}

}
