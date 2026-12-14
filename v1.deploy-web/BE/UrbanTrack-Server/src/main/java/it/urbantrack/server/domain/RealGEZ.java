package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Real number greater than or equal to 0.
 * <p>
 * Value object for real numbers greater than or equal to
 * 0.
 * </p>
 * 
 * @throws DomainValidationException if the value is null or less than 0.
 **/

public record RealGEZ(Double value) {
	@JsonCreator
	public RealGEZ {
		if (value == null || value < 0)
			throw new DomainValidationException("error.validation.int_gez");
	}

	@JsonValue
	public Double value() {
		return value;
	}
}

