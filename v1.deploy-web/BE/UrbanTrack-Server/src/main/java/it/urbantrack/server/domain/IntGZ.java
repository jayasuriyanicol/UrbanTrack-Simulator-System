package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Integer strictly greater than 0.
 * <p>Value object for integers greater than 0.</p>
 * @throws DomainValidationException if the value is null or less than or equal to 0.
	**/

public record IntGZ(Integer value) {
	@JsonCreator
	public IntGZ {
		if (value == null || value <= 0)
			throw new DomainValidationException("error.validation.int_gz");
	}

	@JsonValue
	public Integer value() {
		return value;
	}
}
