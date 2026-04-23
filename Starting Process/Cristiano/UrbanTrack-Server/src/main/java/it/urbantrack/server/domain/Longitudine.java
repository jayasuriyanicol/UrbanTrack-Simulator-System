package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Rappresenta la coordinata geografica di longitudine.
 * <p>
 * Valida che il valore sia compreso nell'intervallo tra -180.0 e 180.0.
 * </p>
 * @param value Il valore decimale della latitudine
 * @throws DomainValidationException se il valore è nullo o fuori dal range [-180, 180]
 */
public record Longitudine(Double value) {
	@JsonCreator
	public Longitudine {
		if (value == null || value < -180.0 || value > 180.0) {
			throw new DomainValidationException("error.validation.longitudine");
		}
	}

	@JsonValue
	public Double value() {
		return value;
	}
}