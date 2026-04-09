package it.urbantrack.server.entity;

import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Comune {
	@Id
	private String nomeComune;

	@OneToMany(mappedBy = "comune")
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private List<Deposito> depositi;
}
