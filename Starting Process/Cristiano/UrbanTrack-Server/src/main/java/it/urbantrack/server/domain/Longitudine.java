package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Represents a geographic longitude coordinate.
 * <p>
 * Ensures that the value is between -180.0 and 180.0.
 * </p>
 * @param value Decimal longitude value.
 * @throws DomainValidationException if the value is null or outside [-180, 180].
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