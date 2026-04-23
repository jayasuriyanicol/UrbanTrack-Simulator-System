package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Intero maggiore o uguale a 0
 * <p>
 * Tipo di dato usato per tipi interi che hanno un dominio maggiore o uguale a
 * 0.
 * </p>
 * 
 * @throws DomainValidationException se il valore è nullo o < 0
 **/

public record IntGEZ(Integer value) {
	@JsonCreator
	public IntGEZ {
		if (value == null || value < 0)
			throw new DomainValidationException("error.validation.int_gez");
	}

	@JsonValue
	public Integer value() {
		return value;
	}
}
