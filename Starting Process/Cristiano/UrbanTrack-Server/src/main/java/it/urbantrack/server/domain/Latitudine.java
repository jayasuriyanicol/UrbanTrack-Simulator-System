package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Rappresenta la coordinata geografica di latitudine.
 * <p>
 * Valida che il valore sia compreso nell'intervallo tra -90.0 e 90.0.
 * </p>
 * @param value Il valore decimale della latitudine
 * @throws DomainValidationException se il valore è nullo o fuori dal range [-90, 90]
 */
public record Latitudine(Double value) {
	@JsonCreator
	public Latitudine {
		if (value == null || value < -90.0 || value > 90.0) {
			throw new DomainValidationException("error.validation.latitudine");
		}
	}

	@JsonValue
	public Double value() {
		return value;
	}
}