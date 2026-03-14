package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Intero maggiore o uguale a 0
 * <p>
 * Tipo di dato usato per tipi interi che hanno un dominio maggiore o uguale a
 * 0.
 * </p>
 * 
 * @throws IllegalArgumentException se il valore è nullo o < 0
 **/

public record IntGEZ(Integer value) {
	@JsonCreator
	public IntGEZ {
		if (value == null || value < 0)
			throw new IllegalArgumentException("Il valore deve essere maggiore o uguale a zero");
	}

	@JsonValue
	public Integer value() {
		return value;
	}
}
