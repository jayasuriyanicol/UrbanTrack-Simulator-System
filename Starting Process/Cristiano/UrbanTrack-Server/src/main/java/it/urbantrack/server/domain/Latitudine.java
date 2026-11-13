package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Represents a geographic latitude coordinate.
 * <p>
 * Ensures that the value is between -90.0 and 90.0.
 * </p>
 * @param value Decimal latitude value.
 * @throws DomainValidationException if the value is null or outside [-90, 90].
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