package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Intero strettamente maggiore di 0
 * <p>Tipo di dato usato per tipi interi che hanno un dominio maggiore di 0.</p>
 * @throws IllegalArgumentException se il valore è nullo o <=  0
	**/

public record IntGZ(Integer value) {
	@JsonCreator
	public IntGZ {
		if (value == null || value <= 0)
			throw new IllegalArgumentException("Il valore deve essere maggiore di zero");
	}

	@JsonValue
	public Integer value() {
		return value;
	}
}
