package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Integer greater than or equal to 0.
 * <p>
 * Value object for integers greater than or equal to
 * 0.
 * </p>
 * 
 * @throws DomainValidationException if the value is null or less than 0.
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
