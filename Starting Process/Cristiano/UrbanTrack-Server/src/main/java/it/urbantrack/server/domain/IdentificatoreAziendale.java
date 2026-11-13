package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Represents the vehicle's unique company identifier.
 * <p>
 * The value must contain exactly four numeric digits.
 * Valid examples: "9085", "1234".
 * </p>
 * @param value Four-digit bus identifier.
 * @throws DomainValidationException if the value is null or does not contain four digits.
 */
public record IdentificatoreAziendale(String value) {
	@JsonCreator
	public IdentificatoreAziendale {
		if (value == null || !value.matches("\\d{4}")) {
			throw new DomainValidationException(
					"error.validation.identificatore_aziendale");
		}
	}

	@JsonValue
	public String value() {
		return value;
	}
}