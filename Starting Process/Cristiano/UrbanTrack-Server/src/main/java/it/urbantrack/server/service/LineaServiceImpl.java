package it.urbantrack.server.service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import it.urbantrack.server.domain.IntGZ;
import it.urbantrack.server.dto.LineaDTO;
import it.urbantrack.server.dto.RegistraLineaDTO;
import it.urbantrack.server.entity.Fermata;
import it.urbantrack.server.entity.Linea;
import it.urbantrack.server.entity.PercorsoLinea;
import it.urbantrack.server.repository.LineaRepository;
import it.urbantrack.server.utility.EntityFinder;
import it.urbantrack.server.utility.mapper.LineaMapper;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class LineaServiceImpl implements LineaService {
	@Autowired
	LineaRepository repoLinea;

	@Autowired
	EntityFinder find;

	@Autowired
	LineaMapper mapper;

	@Override
	public LineaDTO registraLinea(RegistraLineaDTO nuovaLinea) {
		
		Linea toSave = new Linea();

		toSave.setCodiceLinea(nuovaLinea.getCodiceLinea());
		toSave.setNomeLinea(nuovaLinea.getNomeLinea());
		toSave.setPercorso(new ArrayList<PercorsoLinea>());

		List<Integer> ids = nuovaLinea.getIdFermate();

		for (Integer i = 0; i < ids.size(); i++) {
			Fermata fermataLinea = find.fermataOrThrow(ids.get(i));

			PercorsoLinea tappa = new PercorsoLinea();
			tappa.setLinea(toSave);
			tappa.setFermata(fermataLinea);
			tappa.setOrdine(new IntGZ(i + 1));

			toSave.getPercorso().add(tappa);
		}

		Linea saved = repoLinea.save(toSave);
		return mapper.toDTO(saved);
	}

	@Override
	public LineaDTO eliminaLinea(Integer idLinea) {
		LineaDTO found = mapper.toDTO(find.lineaOrThrow(idLinea));

		repoLinea.deleteById(idLinea);

		return found;
	}

	@Override
	public LineaDTO cercaLinea(Integer idLinea) {
		return mapper.toDTO(find.lineaOrThrow(idLinea));
	}

	@Override
	public Collection<LineaDTO> tutteLeLinee() {
		return mapper.toDTO(repoLinea.findAll());
	}

	@Override
	public LineaDTO aggiungiFermataAllaFine(Integer idLinea, Integer idFermataDaAggiungere) {
		Linea foundLinea = find.lineaOrThrow(idLinea);
		Fermata nuovaFermataLinea = find.fermataOrThrow(idFermataDaAggiungere);

		PercorsoLinea tappa = new PercorsoLinea();
		
		tappa.setLinea(foundLinea);
		
		tappa.setFermata(nuovaFermataLinea);
		int nextOrdine = foundLinea.getPercorso().stream().mapToInt(p -> p.getOrdine().value()).max().orElse(0) + 1;
		tappa.setOrdine(new IntGZ(nextOrdine));

		foundLinea.getPercorso().add(tappa);

		return mapper.toDTO(foundLinea);
	}

	@Override
	public LineaDTO cambiaPercorsoFermate(Integer idLinea, List<Integer> idFermate) {
		Linea found = find.lineaOrThrow(idLinea);
		found.getPercorso().clear();

		repoLinea.flush();

		for (Integer i = 0; i < idFermate.size(); i++) {
			Fermata fermataLinea = find.fermataOrThrow(idFermate.get(i));

			PercorsoLinea tappa = new PercorsoLinea();
			tappa.setLinea(found);
			tappa.setFermata(fermataLinea);
			tappa.setOrdine(new IntGZ(i + 1));

			found.getPercorso().add(tappa);
		}

		return mapper.toDTO(found);
	}
}
